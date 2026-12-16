import React, {useMemo, useState} from 'react';

import {SectionList, View} from 'react-native';

import {
  ActivityIndicator,
  Badge,
  Button,
  Card,
  Chip,
  Dialog,
  FAB,
  IconButton,
  Menu,
  Portal,
  Searchbar,
  SegmentedButtons,
  Text,
  useTheme,
} from 'react-native-paper';

import {useSafeAreaInsets} from 'react-native-safe-area-context';

import MaterialDesignIcons from '@react-native-vector-icons/material-design-icons';

import moment from 'moment';
import 'moment/locale/es';

import {useInvitations} from '../context/InvitationsContext';
import {useFeedback} from '../../../shared/feedback/FeedbackContext';
import {ConfirmDialog} from '../../../shared/components/ConfirmDialog';
import {
  FilterSelect,
  type FilterSelectOption,
} from '../components/FilterSelect';
import {
  formatInvitationDate,
  formatInvitationTime,
} from '../components/InvitationCard';

import type {SavedInvitation} from '../models/invitation.types';
import type {DiscoursesScreenProps} from '../../../navigation/navigation.types';
import {makeStyles, useAppTheme, useSegmentedButtonsTheme} from '../../../theme';
import {getStatus, type ShareStatus} from '../../../shared/status/status';
import {StatusChip} from '../../../shared/status/StatusChip';
import {useSettings} from '../../settings/context/SettingsContext';
import {
  getInvitationKind,
  type InvitationKind,
} from '../utils/invitation.kind';

type TimeFilter = 'upcoming' | 'past' | 'all';

/*
 * Qué invitaciones se listan: las de discursos en mi congregación
 * (de oradores locales o visitantes) o las de mis oradores que salen
 * a discursar a otra congregación.
 */
type ScopeFilter = 'home' | 'outgoing';

const SCOPE_OPTIONS: FilterSelectOption<ScopeFilter>[] = [
  {value: 'home', label: 'Discursos en mi congregación'},
  {value: 'outgoing', label: 'Salidas a discursar'},
];

function matchesScope(
  kind: InvitationKind | null,
  scope: ScopeFilter,
): boolean {
  return scope === 'outgoing' ? kind === 'outgoing' : kind !== 'outgoing';
}

const SPEAKER_KIND_INFO = {
  local: {label: 'Local', icon: 'home-account'},
  visitor: {label: 'Visitante', icon: 'account-arrow-right-outline'},
} as const;

/** Etiqueta que distingue al orador local del visitante. */
function SpeakerKindLabel({
  kind,
}: {
  kind: 'local' | 'visitor';
}): React.JSX.Element {
  const styles = useStyles();
  const {colors} = useAppTheme();
  const info = SPEAKER_KIND_INFO[kind];
  const isLocal = kind === 'local';

  return (
    <View
      style={[styles.kindLabel, isLocal ? styles.kindLocal : styles.kindVisitor]}>
      <MaterialDesignIcons
        name={info.icon}
        size={13}
        color={isLocal ? colors.primary : colors.onSurfaceVariant}
      />
      <Text
        style={[
          styles.kindText,
          isLocal ? styles.kindTextLocal : styles.kindTextVisitor,
        ]}>
        {info.label}
      </Text>
    </View>
  );
}

/** Minúsculas y sin acentos, para que "jesus" encuentre "Jesús". */
function normalizeText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/*
 * Busca por nombre del orador y título del discurso (en cualquier
 * parte del texto) y por número de bosquejo (desde el inicio, para
 * que "12" encuentre el 12 y el 120, pero no el 112).
 */
function matchesSearch(invitation: SavedInvitation, query: string): boolean {
  const normalizedQuery = normalizeText(query);

  if (!normalizedQuery) {
    return true;
  }

  return (
    normalizeText(invitation.speakerName).includes(normalizedQuery) ||
    normalizeText(invitation.topic).includes(normalizedQuery) ||
    invitation.speechNumber.trim().startsWith(normalizedQuery)
  );
}

const TIME_FILTER_BUTTONS = [
  {value: 'upcoming', label: 'Próximos'},
  {value: 'past', label: 'Pasados'},
  {value: 'all', label: 'Todo'},
];

function matchesTimeFilter(
  invitation: SavedInvitation,
  filter: TimeFilter,
  todayKey: string,
): boolean {
  if (filter === 'upcoming') {
    return invitation.speechDate >= todayKey;
  }

  if (filter === 'past') {
    return invitation.speechDate < todayKey;
  }

  return true;
}

/** `null` significa "Todos". */
type YearFilter = string | null;
/** Mes en formato "01"–"12"; `null` significa "Todos". */
type MonthFilter = string | null;

function getYear(invitation: SavedInvitation): string {
  return invitation.speechDate.slice(0, 4);
}

function getMonth(invitation: SavedInvitation): string {
  return invitation.speechDate.slice(5, 7);
}

function matchesFilters(
  invitation: SavedInvitation,
  year: YearFilter,
  month: MonthFilter,
): boolean {
  return (
    (year === null || getYear(invitation) === year) &&
    (month === null || getMonth(invitation) === month)
  );
}

const MONTH_NAMES = moment.localeData('es').months();

const MONTH_KEYS = MONTH_NAMES.map((_, index) =>
  String(index + 1).padStart(2, '0'),
);

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Fecha corta para la etiqueta de la tarjeta, p. ej. "Dom 21 dic". */
function formatShortDate(date: string): string {
  return capitalize(
    moment(date).locale('es').format('ddd D MMM').replace(/\./g, ''),
  );
}

interface InvitationSection {
  title: string;
  data: SavedInvitation[];
}

function getTodayKey(): string {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');

  return `${today.getFullYear()}-${month}-${day}`;
}

function compareBySchedule(a: SavedInvitation, b: SavedInvitation): number {
  return `${a.speechDate} ${a.speechTime}`.localeCompare(
    `${b.speechDate} ${b.speechTime}`,
  );
}

/*
 * Agrupa las invitaciones por mes. Primero va el mes actual y los
 * siguientes (del más cercano al más lejano); después los meses
 * anteriores (del más reciente al más antiguo).
 */
function buildSections(
  invitations: SavedInvitation[],
  onlyPast = false,
): InvitationSection[] {
  // En "Pasados" todo va del más reciente al más antiguo, incluido el mes actual.
  const currentMonthKey = onlyPast ? '9999-99' : getTodayKey().slice(0, 7);
  const groups = new Map<string, SavedInvitation[]>();

  invitations.forEach(invitation => {
    const key = invitation.speechDate.slice(0, 7);
    const group = groups.get(key);

    if (group) {
      group.push(invitation);
    } else {
      groups.set(key, [invitation]);
    }
  });

  const keys = Array.from(groups.keys());

  const upcomingKeys = keys
    .filter(key => key >= currentMonthKey)
    .sort((a, b) => a.localeCompare(b));

  const pastKeys = keys
    .filter(key => key < currentMonthKey)
    .sort((a, b) => b.localeCompare(a));

  const toSection = (key: string, isPast: boolean): InvitationSection => {
    const data = groups.get(key) ?? [];

    return {
      title: capitalize(
        moment(`${key}-01`).locale('es').format('MMMM YYYY'),
      ),
      data: isPast
        ? data.sort((a, b) => compareBySchedule(b, a))
        : data.sort(compareBySchedule),
    };
  };

  return [
    ...upcomingKeys.map(key => toSection(key, false)),
    ...pastKeys.map(key => toSection(key, true)),
  ];
}

/** Colores del menú de cada tarjeta, en la gama azul de la app. */
interface InvitationListItemProps {
  invitation: SavedInvitation;
  kind: InvitationKind | null;
  isPast: boolean;
  onOpen: () => void;
  onEdit: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onStatusChange: (status: ShareStatus) => void;
}

function InvitationListItem({
  invitation,
  kind,
  isPast,
  onOpen,
  onEdit,
  onDuplicate,
  onDelete,
  onStatusChange,
}: InvitationListItemProps): React.JSX.Element {
  const {colors} = useAppTheme();
  const menuItemTheme = {colors: {onSurfaceVariant: colors.primary}};
  const styles = useStyles();
  const theme = useTheme();
  const [menuVisible, setMenuVisible] = useState(false);

  const closeMenuAnd = (action: () => void) => () => {
    setMenuVisible(false);
    action();
  };

  return (
    <Card
      mode="contained"
      style={[styles.card, isPast && styles.cardPast]}
      onPress={onOpen}>
      <Card.Content style={styles.cardContent}>
        <View style={styles.cardHeader}>
          <View style={styles.badge}>
            <MaterialDesignIcons
              name="calendar-outline"
              size={16}
              color={colors.accent}
            />
            <Text style={styles.badgeText}>
              {formatShortDate(invitation.speechDate)} ·{' '}
              {formatInvitationTime(invitation.speechTime)}
            </Text>
          </View>

          <View style={styles.cardHeaderEnd}>
            <StatusChip
              status={getStatus(invitation)}
              onChange={onStatusChange}
            />

            <Menu
              visible={menuVisible}
              onDismiss={() => setMenuVisible(false)}
              contentStyle={styles.cardMenu}
              anchor={
                <IconButton
                  icon="dots-vertical"
                  size={20}
                  style={styles.menuButton}
                  onPress={() => setMenuVisible(true)}
                  accessibilityLabel="Más opciones"
                />
              }>
              <Menu.Item
                leadingIcon="share-variant-outline"
                title="Ver y compartir"
                theme={menuItemTheme}
                titleStyle={styles.cardMenuText}
                onPress={closeMenuAnd(onOpen)}
              />
              <Menu.Item
                leadingIcon="pencil-outline"
                title="Editar"
                theme={menuItemTheme}
                titleStyle={styles.cardMenuText}
                onPress={closeMenuAnd(onEdit)}
              />
              <Menu.Item
                leadingIcon="content-copy"
                title="Duplicar"
                theme={menuItemTheme}
                titleStyle={styles.cardMenuText}
                onPress={closeMenuAnd(onDuplicate)}
              />
              <Menu.Item
                leadingIcon="delete-outline"
                title="Eliminar"
                theme={{colors: {onSurfaceVariant: theme.colors.error}}}
                titleStyle={{color: theme.colors.error}}
                onPress={closeMenuAnd(onDelete)}
              />
            </Menu>
          </View>
        </View>

        <Text variant="titleMedium" style={styles.topic} numberOfLines={2}>
          <Text style={styles.speechNumber}>
            #{invitation.speechNumber} ·{' '}
          </Text>
          {invitation.topic}
        </Text>

        <View style={styles.metaRow}>
          <MaterialDesignIcons
            name="account-outline"
            size={16}
            color={theme.colors.outline}
          />
          <Text variant="bodyMedium" style={styles.metaText} numberOfLines={1}>
            {invitation.speakerName}
          </Text>
          {kind === 'local' || kind === 'visitor' ? (
            <SpeakerKindLabel kind={kind} />
          ) : null}
        </View>

        {/* En las salidas importa a dónde va el orador, no de dónde es. */}
        {kind === 'outgoing' ? (
          <View style={styles.metaRow}>
            <MaterialDesignIcons
              name="map-marker-outline"
              size={16}
              color={theme.colors.outline}
            />
            <Text
              variant="bodyMedium"
              style={styles.metaText}
              numberOfLines={1}>
              {invitation.hostCongregation}
            </Text>
          </View>
        ) : (
          <View style={styles.metaRow}>
            <MaterialDesignIcons
              name="account-group-outline"
              size={16}
              color={theme.colors.outline}
            />
            <Text
              variant="bodyMedium"
              style={styles.metaText}
              numberOfLines={1}>
              {invitation.speakerCongregation}
            </Text>
          </View>
        )}
      </Card.Content>
    </Card>
  );
}

export function DiscoursesScreen({
  navigation,
}: DiscoursesScreenProps): React.JSX.Element {
  const {colors} = useAppTheme();
  const segmentedTheme = useSegmentedButtonsTheme();
  const styles = useStyles();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const {
    invitations,
    isLoading,
    deleteInvitation,
    restoreInvitation,
    setInvitationStatus,
  } = useInvitations();
  const {showMessage} = useFeedback();
  const {settings} = useSettings();
  const myCongregation = settings.congregation.name;
  // Sin "Mi congregación" no se distinguen las salidas a discursar.
  const canFilterScope = myCongregation.trim().length > 0;

  const todayKey = getTodayKey();

  const kinds = useMemo(
    () =>
      new Map(
        invitations.map(invitation => [
          invitation.id,
          getInvitationKind(invitation, myCongregation),
        ]),
      ),
    [invitations, myCongregation],
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [filtersVisible, setFiltersVisible] = useState(false);
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('upcoming');
  const [yearFilter, setYearFilter] = useState<YearFilter>(null);
  const [monthFilter, setMonthFilter] = useState<MonthFilter>(null);
  const [scopeFilter, setScopeFilter] = useState<ScopeFilter>('home');
  const activeScope: ScopeFilter = canFilterScope ? scopeFilter : 'home';
  const isOutgoing = activeScope === 'outgoing';

  /*
   * Primero se aplican el tipo (en mi congregación o salidas),
   * la búsqueda y Próximos / Pasados / Todo;
   * mes y año filtran sobre ese resultado.
   */
  const timeFiltered = useMemo(
    () =>
      invitations.filter(
        invitation =>
          matchesScope(kinds.get(invitation.id) ?? null, activeScope) &&
          matchesSearch(invitation, searchQuery) &&
          matchesTimeFilter(invitation, timeFilter, todayKey),
      ),
    [invitations, kinds, activeScope, searchQuery, timeFilter, todayKey],
  );

  // Años con invitaciones, del más reciente al más antiguo.
  const years = useMemo(
    () =>
      Array.from(new Set(timeFiltered.map(getYear))).sort((a, b) =>
        b.localeCompare(a),
      ),
    [timeFiltered],
  );

  /*
   * Si se borran las invitaciones del año o mes elegido,
   * el filtro vuelve a "Todos" para no dejar la lista vacía.
   */
  const activeYear =
    yearFilter && years.includes(yearFilter) ? yearFilter : null;

  const countFor = (month: MonthFilter): number =>
    timeFiltered.filter(invitation =>
      matchesFilters(invitation, activeYear, month),
    ).length;

  const activeMonth =
    monthFilter && countFor(monthFilter) > 0 ? monthFilter : null;

  const yearOptions: FilterSelectOption<YearFilter>[] = [
    {value: null, label: 'Todos'},
    ...years.map(year => ({value: year, label: year})),
  ];

  // Los meses sin invitaciones (en el año elegido) aparecen deshabilitados.
  const monthOptions: FilterSelectOption<MonthFilter>[] = [
    {value: null, label: 'Todos'},
    ...MONTH_KEYS.map((key, index) => ({
      value: key,
      label: capitalize(MONTH_NAMES[index]),
      disabled: countFor(key) === 0,
    })),
  ];

  const sections = buildSections(
    timeFiltered.filter(invitation =>
      matchesFilters(invitation, activeYear, activeMonth),
    ),
    timeFilter === 'past',
  );

  const handleCreate = (): void => {
    navigation.navigate('InvitationForm');
  };

  const handleOpen = (invitation: SavedInvitation): void => {
    navigation.navigate('InvitationPreview', {invitationId: invitation.id});
  };

  const handleEdit = (invitation: SavedInvitation): void => {
    navigation.navigate('InvitationForm', {invitationId: invitation.id});
  };

  // Abre el formulario como invitación nueva, con los datos de esta.
  const handleDuplicate = (invitation: SavedInvitation): void => {
    navigation.navigate('InvitationForm', {duplicateFromId: invitation.id});
  };

  // Elemento pendiente de confirmar en el diálogo de eliminar.
  const [pendingDelete, setPendingDelete] = useState<SavedInvitation | null>(null);

  const handleDelete = (invitation: SavedInvitation): void => {
    setPendingDelete(invitation);
  };

  const confirmDelete = (): void => {
    const invitation = pendingDelete;
    setPendingDelete(null);

    if (!invitation) {
      return;
    }

    deleteInvitation(invitation.id)
      .then(() =>
        showMessage('Invitación eliminada', {
          actionLabel: 'Deshacer',
          onAction: () => {
            restoreInvitation(invitation).catch(error =>
              console.error('Error restoring invitation:', error),
            );
          },
        }),
      )
      .catch(error => {
        console.error('Error deleting invitation:', error);
        showMessage('No se pudo eliminar la invitación');
      });
  };

  const hasInvitations = invitations.length > 0;
  const isSearching = searchQuery.trim().length > 0;
  const activeFilters =
    (activeYear ? 1 : 0) + (activeMonth ? 1 : 0) + (isOutgoing ? 1 : 0);

  const clearFilters = (): void => {
    setYearFilter(null);
    setMonthFilter(null);
    setScopeFilter('home');
  };

  let emptyTitle = isOutgoing
    ? 'No hay salidas próximas'
    : 'No hay discursos próximos';
  let emptyDescription =
    'Cambia el filtro a "Todo" para ver el resto de tus invitaciones.';

  if (!hasInvitations) {
    emptyTitle = 'No hay invitaciones creadas';
    emptyDescription =
      'Comienza creando tu primera invitación. Se guardará en tu dispositivo para que puedas verla, editarla o compartirla cuando quieras.';
  } else if (isSearching) {
    emptyTitle = 'Sin resultados';
    emptyDescription =
      'No hay discursos que coincidan con tu búsqueda en esta vista. Prueba con otro nombre, tema o número de bosquejo, o cambia el filtro a "Todo".';
  } else if (timeFilter === 'past') {
    emptyTitle = isOutgoing
      ? 'No hay salidas pasadas'
      : 'No hay discursos pasados';
  } else if (isOutgoing && timeFilter === 'all') {
    emptyTitle = 'No hay salidas a discursar';
    emptyDescription =
      'Aquí aparecen las invitaciones de oradores de tu congregación para discursar en otra.';
  }

  const renderEmptyState = (): React.JSX.Element => (
    <View style={styles.emptyState}>
      <MaterialDesignIcons
        name="book-search-outline"
        size={80}
        color={theme.colors.primary}
        style={styles.emptyIcon}
      />

      <Text variant="headlineSmall" style={styles.emptyTitle}>
        {emptyTitle}
      </Text>

      <Text variant="bodyMedium" style={styles.emptyDescription}>
        {emptyDescription}
      </Text>
    </View>
  );

  return (
    <View
      style={[
        styles.container,
        {backgroundColor: theme.colors.background, paddingTop: insets.top},
      ]}>
      <View style={styles.header}>
        <Text variant="headlineMedium" style={styles.headerTitle}>
          Discursos
        </Text>

        {invitations.length > 0 ? (
          <Text variant="bodyMedium" style={styles.headerSubtitle}>
            {invitations.length}{' '}
            {invitations.length === 1
              ? 'invitación guardada'
              : 'invitaciones guardadas'}
          </Text>
        ) : null}
      </View>

      {hasInvitations ? (
        <>
          <View style={styles.searchRow}>
            <Searchbar
              placeholder="Orador, tema o número"
              value={searchQuery}
              onChangeText={setSearchQuery}
              style={styles.searchbar}
              inputStyle={styles.searchInput}
              iconColor={theme.colors.outline}
              autoCorrect={false}
            />

            <View>
              <IconButton
                icon="tune-variant"
                mode="outlined"
                size={22}
                iconColor={colors.primary}
                style={styles.filtersButton}
                onPress={() => setFiltersVisible(true)}
                accessibilityLabel="Filtros"
              />
              {activeFilters > 0 ? (
                <Badge size={18} style={styles.filtersBadge}>
                  {activeFilters}
                </Badge>
              ) : null}
            </View>
          </View>

          <SegmentedButtons
            value={timeFilter}
            onValueChange={value => setTimeFilter(value as TimeFilter)}
            buttons={TIME_FILTER_BUTTONS}
            theme={segmentedTheme}
            style={styles.timeFilter}
          />

          {activeFilters > 0 ? (
            <View style={styles.activeFilters}>
              {isOutgoing ? (
                <Chip
                  compact
                  icon="map-marker-path"
                  style={styles.activeFilterChip}
                  onClose={() => setScopeFilter('home')}>
                  Salidas a discursar
                </Chip>
              ) : null}
              {activeMonth ? (
                <Chip
                  compact
                  style={styles.activeFilterChip}
                  onClose={() => setMonthFilter(null)}>
                  {capitalize(MONTH_NAMES[Number(activeMonth) - 1])}
                </Chip>
              ) : null}
              {activeYear ? (
                <Chip
                  compact
                  style={styles.activeFilterChip}
                  onClose={() => setYearFilter(null)}>
                  {activeYear}
                </Chip>
              ) : null}
            </View>
          ) : null}
        </>
      ) : null}

      <Portal>
        <Dialog
          visible={filtersVisible}
          onDismiss={() => setFiltersVisible(false)}
          style={styles.dialog}>
          <Dialog.Title style={styles.dialogTitle}>Filtros</Dialog.Title>

          <Dialog.Content style={styles.dialogContent}>
            {canFilterScope ? (
              <FilterSelect
                label="Mostrar"
                value={activeScope}
                options={SCOPE_OPTIONS}
                onChange={setScopeFilter}
              />
            ) : null}

            <FilterSelect
              label="Mes"
              value={activeMonth}
              options={monthOptions}
              onChange={setMonthFilter}
            />

            <FilterSelect
              label="Año"
              value={activeYear}
              options={yearOptions}
              onChange={setYearFilter}
            />
          </Dialog.Content>

          <Dialog.Actions>
            <Button
              textColor={colors.primary}
              disabled={activeFilters === 0}
              onPress={clearFilters}>
              Limpiar
            </Button>
            <Button
              mode="contained"
              style={styles.dialogButton}
              onPress={() => setFiltersVisible(false)}>
              Listo
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      {isLoading ? (
        <ActivityIndicator style={styles.loader} />
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={item => item.id}
          contentContainerStyle={[
            styles.listContent,
            sections.length === 0 && styles.listContentEmpty,
          ]}
          stickySectionHeadersEnabled={false}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={renderEmptyState}
          renderSectionHeader={({section}) => (
            <Text variant="titleSmall" style={styles.sectionTitle}>
              {section.title}
            </Text>
          )}
          renderItem={({item}) => (
            <InvitationListItem
              invitation={item}
              kind={kinds.get(item.id) ?? null}
              isPast={item.speechDate < todayKey}
              onOpen={() => handleOpen(item)}
              onEdit={() => handleEdit(item)}
              onDuplicate={() => handleDuplicate(item)}
              onDelete={() => handleDelete(item)}
              onStatusChange={status => setInvitationStatus(item.id, status)}
            />
          )}
        />
      )}

      <FAB
        icon="plus"
        label="Crear invitación"
        style={[styles.fab, {backgroundColor: theme.colors.primary}]}
        color={theme.colors.onPrimary}
        onPress={handleCreate}
      />

      <ConfirmDialog
        visible={pendingDelete !== null}
        destructive
        icon="delete-alert-outline"
        title="¿Eliminar invitación?"
        message={
          pendingDelete ? (
            <>
              Se eliminará la invitación de{' '}
              <Text style={styles.dialogEmphasis}>
                {pendingDelete.speakerName}
              </Text>{' '}
              para el {formatInvitationDate(pendingDelete.speechDate)}.
              Podrás deshacerlo justo después.
            </>
          ) : (
            ''
          )
        }
        confirmLabel="Eliminar"
        onConfirm={confirmDelete}
        onDismiss={() => setPendingDelete(null)}
      />
    </View>
  );
}

const useStyles = makeStyles(colors => ({
  container: {
    flex: 1,
  },

  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },

  headerTitle: {
    fontWeight: '700',
  },

  headerSubtitle: {
    opacity: 0.7,
    marginTop: 2,
  },

  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 8,
  },

  searchbar: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.fieldBorder,
    backgroundColor: colors.surface,
    elevation: 0,
  },

  searchInput: {
    minHeight: 0,
  },

  filtersButton: {
    margin: 0,
    width: 48,
    height: 48,
    borderRadius: 12,
    borderColor: colors.fieldBorder,
    backgroundColor: colors.surface,
  },

  filtersBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: colors.primary,
  },

  timeFilter: {
    marginHorizontal: 16,
    marginBottom: 4,
  },

  activeFilters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 8,
  },

  activeFilterChip: {
    backgroundColor: colors.primarySoft,
  },

  dialog: {
    backgroundColor: colors.surface,
    borderRadius: 20,
  },

  dialogTitle: {
    fontWeight: '700',
  },

  dialogContent: {
    gap: 12,
  },

  dialogButton: {
    borderRadius: 12,
    paddingHorizontal: 8,
  },

  loader: {
    marginTop: 48,
  },

  listContent: {
    paddingHorizontal: 16,
    // Espacio para que el botón flotante no tape la última tarjeta.
    paddingBottom: 104,
  },

  listContentEmpty: {
    flexGrow: 1,
  },

  sectionTitle: {
    marginTop: 16,
    marginBottom: 8,
    marginLeft: 4,
    fontWeight: '700',
    opacity: 0.6,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },

  card: {
    marginBottom: 12,
    borderRadius: 20,
    backgroundColor: colors.surface,
  },

  cardPast: {
    opacity: 0.65,
  },

  cardContent: {
    gap: 6,
  },

  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  cardHeaderEnd: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },

  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.accentContainer,
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 16,
  },

  badgeText: {
    color: colors.accent,
    fontWeight: '700',
    fontSize: 12,
    letterSpacing: 0.5,
  },

  cardMenu: {
    backgroundColor: colors.primarySofter,
    borderRadius: 12,
  },

  cardMenuText: {
    color: colors.onSurface,
  },

  menuButton: {
    margin: 0,
    marginRight: -8,
  },

  topic: {
    fontWeight: '700',
    marginBottom: 4,
  },

  speechNumber: {
    color: colors.accent,
    fontSize: 14,
    fontWeight: '700',
  },

  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  metaText: {
    flex: 1,
    color: colors.onSurfaceVariant,
  },

  kindLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 10,
    borderWidth: 1,
  },

  kindLocal: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primarySoft,
  },

  kindVisitor: {
    backgroundColor: colors.surface,
    borderColor: colors.fieldBorder,
  },

  kindText: {
    fontSize: 11,
    fontWeight: '700',
  },

  kindTextLocal: {
    color: colors.primary,
  },

  kindTextVisitor: {
    color: colors.onSurfaceVariant,
  },

  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },

  emptyIcon: {
    marginBottom: 20,
  },

  emptyTitle: {
    textAlign: 'center',
    marginBottom: 8,
    fontWeight: '600',
  },

  emptyDescription: {
    textAlign: 'center',
    maxWidth: 300,
    lineHeight: 22,
    opacity: 0.7,
  },

  dialogEmphasis: {
    fontWeight: '700',
    color: colors.onSurface,
  },

  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
  },
}));
