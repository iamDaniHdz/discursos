import React, {useMemo, useState} from 'react';

import {Pressable, SectionList, StyleSheet, View} from 'react-native';

import {
  ActivityIndicator,
  Card,
  FAB,
  IconButton,
  Menu,
  Text,
  useTheme,
} from 'react-native-paper';

import {useSafeAreaInsets} from 'react-native-safe-area-context';

import MaterialDesignIcons from '@react-native-vector-icons/material-design-icons';

import moment from 'moment';
import 'moment/locale/es';

import {
  FilterSelect,
  type FilterSelectOption,
} from '../../invitations/components/FilterSelect';
import {formatInvitationDate} from '../../invitations/components/InvitationCard';
import {useAssignments} from '../context/AssignmentsContext';
import {formatWeekTitle, getWeekKey} from '../utils/week.utils';
import {useFeedback} from '../../../shared/feedback/FeedbackContext';
import {ConfirmDialog} from '../../../shared/components/ConfirmDialog';
import {parseIntervention} from '../constants/assignment.constants';

import type {
  AssignmentRoom,
  SavedAssignment,
} from '../models/assignment.types';
import type {AssignmentsScreenProps} from '../../../navigation/navigation.types';
import {makeStyles, useAppTheme} from '../../../theme';
import {getStatus, type ShareStatus} from '../../../shared/status/status';
import {StatusChip} from '../../../shared/status/StatusChip';

/** Colores del menú de cada tarjeta, en la gama azul de la app. */
const MONTH_NAMES = moment.localeData('es').months();

const MONTH_KEYS = MONTH_NAMES.map((_, index) =>
  String(index + 1).padStart(2, '0'),
);

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Lunes de cada semana que pertenece al mes indicado. */
function getWeeksOfMonth(year: string, month: string): string[] {
  const firstDay = moment(`${year}-${month}-01`);
  let monday = firstDay.clone().startOf('isoWeek');

  if (monday.isBefore(firstDay)) {
    monday = monday.add(1, 'week');
  }

  const weeks: string[] = [];

  while (monday.format('MM') === month) {
    weeks.push(monday.format('YYYY-MM-DD'));
    monday = monday.clone().add(1, 'week');
  }

  return weeks;
}

/** Mes abreviado sin punto: "dic", "ene". */
function shortMonth(date: moment.Moment): string {
  return date.format('MMM').replace('.', '');
}

/*
 * "14-20 de dic de 2026". Si la semana cruza de mes:
 * "30 de nov-6 de dic de 2026", y si cruza de año:
 * "28 de dic de 2026-3 de ene de 2027".
 */
function formatWeekShort(weekKey: string): string {
  const start = moment(weekKey).locale('es');
  const end = start.clone().add(6, 'days');
  const endText = `${end.format('D')} de ${shortMonth(end)} de ${end.format(
    'YYYY',
  )}`;

  if (start.month() === end.month()) {
    return `${start.format('D')}-${endText}`;
  }

  if (start.year() === end.year()) {
    return `${start.format('D')} de ${shortMonth(start)}-${endText}`;
  }

  return `${start.format('D')} de ${shortMonth(start)} de ${start.format(
    'YYYY',
  )}-${endText}`;
}

function getTodayKey(): string {
  return moment().format('YYYY-MM-DD');
}

/** Asignaciones de una misma semana con la misma intervención. */
interface AssignmentGroup {
  key: string;
  intervention: string;
  number: string | null;
  assignments: SavedAssignment[];
}

interface AssignmentSection {
  key: string;
  title: string;
  data: AssignmentGroup[];
}

const ROOM_ORDER: Record<AssignmentRoom, number> = {
  Principal: 0,
  Auxiliar: 1,
};

/*
 * Agrupa por semana (de la más antigua a la más reciente) y, dentro
 * de cada semana, junta en una sola tarjeta las asignaciones con la
 * misma intervención (ej. "4. Empecemos conversaciones").
 */
function buildSections(assignments: SavedAssignment[]): AssignmentSection[] {
  const weeks = new Map<string, Map<string, SavedAssignment[]>>();

  assignments.forEach(assignment => {
    const weekKey = getWeekKey(assignment.date);
    const groups = weeks.get(weekKey) ?? new Map<string, SavedAssignment[]>();

    groups.set(assignment.intervention, [
      ...(groups.get(assignment.intervention) ?? []),
      assignment,
    ]);
    weeks.set(weekKey, groups);
  });

  return Array.from(weeks.keys())
    .sort((a, b) => a.localeCompare(b))
    .map(weekKey => {
      const groups =
        weeks.get(weekKey) ?? new Map<string, SavedAssignment[]>();

      const data: AssignmentGroup[] = Array.from(groups.entries())
        .sort(([a], [b]) => a.localeCompare(b, 'es', {numeric: true}))
        .map(([intervention, items]) => ({
          key: `${weekKey}-${intervention}`,
          intervention,
          number: parseIntervention(intervention).number,
          // Primero la sala principal y luego la auxiliar.
          assignments: [...items].sort(
            (a, b) =>
              ROOM_ORDER[a.room] - ROOM_ORDER[b.room] ||
              a.date.localeCompare(b.date),
          ),
        }));

      return {key: weekKey, title: formatWeekTitle(weekKey), data};
    });
}

interface PersonRowProps {
  name: string;
}

function PersonRow({name}: PersonRowProps): React.JSX.Element {
  const {colors} = useAppTheme();
  const styles = useStyles();
  return (
    <View style={styles.personRow}>
      <View style={styles.personIcon}>
        <MaterialDesignIcons name="account-outline" size={20} color={colors.onSurfaceVariant} />
      </View>
      <Text variant="bodyLarge" style={styles.personName} numberOfLines={1}>
        {name}
      </Text>
    </View>
  );
}

interface AssignmentGroupCardProps {
  group: AssignmentGroup;
  isPast: boolean;
  onOpen: (assignment: SavedAssignment) => void;
  onEdit: (assignment: SavedAssignment) => void;
  onDuplicate: (assignment: SavedAssignment) => void;
  onDelete: (assignment: SavedAssignment) => void;
  onStatusChange: (assignment: SavedAssignment, status: ShareStatus) => void;
}

function AssignmentGroupCard({
  group,
  isPast,
  onOpen,
  onEdit,
  onDuplicate,
  onDelete,
  onStatusChange,
}: AssignmentGroupCardProps): React.JSX.Element {
  const {colors} = useAppTheme();
  const menuItemTheme = {colors: {onSurfaceVariant: colors.primary}};
  const styles = useStyles();
  const theme = useTheme();
  const [menuVisible, setMenuVisible] = useState(false);

  const closeMenuAnd = (action: () => void) => () => {
    setMenuVisible(false);
    action();
  };

  // Si hay dos asignaciones en la misma sala, el menú también muestra el nombre.
  const menuLabel = (assignment: SavedAssignment): string => {
    const sameRoom = group.assignments.filter(
      item => item.room === assignment.room,
    ).length;
    const room = `sala ${assignment.room.toLowerCase()}`;

    return sameRoom > 1 ? `${room} · ${assignment.name}` : room;
  };

  return (
    <Card mode="contained" style={[styles.card, isPast && styles.cardPast]}>
      <Card.Content>
        <View style={styles.cardHeader}>
          {group.number ? (
            <View style={styles.badge}>
              <MaterialDesignIcons
                name="book-open-variant"
                size={16}
                color={colors.accent}
              />
              <Text style={styles.badgeText}>Asignación {group.number}</Text>
            </View>
          ) : (
            <View />
          )}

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
            {group.assignments.map(assignment => (
              <Menu.Item
                key={`open-${assignment.id}`}
                leadingIcon="share-variant-outline"
                title={`Ver y compartir ${menuLabel(assignment)}`}
                theme={menuItemTheme}
                titleStyle={styles.cardMenuText}
                onPress={closeMenuAnd(() => onOpen(assignment))}
              />
            ))}
            {group.assignments.map(assignment => (
              <Menu.Item
                key={`edit-${assignment.id}`}
                leadingIcon="pencil-outline"
                title={`Editar ${menuLabel(assignment)}`}
                theme={menuItemTheme}
                titleStyle={styles.cardMenuText}
                onPress={closeMenuAnd(() => onEdit(assignment))}
              />
            ))}
            {group.assignments.map(assignment => (
              <Menu.Item
                key={`duplicate-${assignment.id}`}
                leadingIcon="content-copy"
                title={`Duplicar ${menuLabel(assignment)}`}
                theme={menuItemTheme}
                titleStyle={styles.cardMenuText}
                onPress={closeMenuAnd(() => onDuplicate(assignment))}
              />
            ))}
            {group.assignments.map(assignment => (
              <Menu.Item
                key={`delete-${assignment.id}`}
                leadingIcon="delete-outline"
                title={`Eliminar ${menuLabel(assignment)}`}
                theme={{colors: {onSurfaceVariant: theme.colors.error}}}
                titleStyle={{color: theme.colors.error}}
                onPress={closeMenuAnd(() => onDelete(assignment))}
              />
            ))}
          </Menu>
        </View>

        <Text variant="titleMedium" style={styles.title}>
          {group.intervention}
        </Text>

        {group.assignments.map((assignment, index) => (
          <Pressable
            key={assignment.id}
            onPress={() => onOpen(assignment)}
            accessibilityRole="button"
            accessibilityLabel={`Ver asignación de ${assignment.name}`}
            style={({pressed}) => [
              styles.roomBlock,
              index > 0 && styles.roomBlockDivider,
              pressed && styles.roomBlockPressed,
            ]}>
            <View style={styles.roomHeader}>
              <Text variant="bodyMedium" style={styles.roomLabel}>
                Sala {assignment.room.toLowerCase()}
              </Text>

              <StatusChip
                status={getStatus(assignment)}
                onChange={status => onStatusChange(assignment, status)}
              />
            </View>

            <PersonRow name={assignment.name} />

            {assignment.helper ? <PersonRow name={assignment.helper} /> : null}
          </Pressable>
        ))}
      </Card.Content>
    </Card>
  );
}

export function AssignmentsScreen({
  navigation,
}: AssignmentsScreenProps): React.JSX.Element {
  const {colors} = useAppTheme();
  const styles = useStyles();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const {
    assignments,
    isLoading,
    deleteAssignment,
    restoreAssignment,
    setAssignmentStatus,
  } = useAssignments();
  const {showMessage} = useFeedback();

  const todayKey = getTodayKey();
  const currentWeekKey = getWeekKey(todayKey);
  const currentYear = currentWeekKey.slice(0, 4);
  const currentMonth = currentWeekKey.slice(5, 7);

  // Por defecto: año, mes y semana actuales.
  const [yearFilter, setYearFilter] = useState<string>(currentYear);
  const [monthFilter, setMonthFilter] = useState<string | null>(currentMonth);
  const [weekFilter, setWeekFilter] = useState<string | null>(currentWeekKey);

  const isOnCurrentWeek =
    yearFilter === currentYear &&
    monthFilter === currentMonth &&
    weekFilter === currentWeekKey;

  // Años con asignaciones, más el actual y el elegido, del más reciente al más antiguo.
  const years = useMemo(() => {
    const set = new Set(
      assignments.map(assignment =>
        getWeekKey(assignment.date).slice(0, 4),
      ),
    );
    set.add(currentYear);
    set.add(yearFilter);

    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [assignments, currentYear, yearFilter]);

  const weeks = monthFilter ? getWeeksOfMonth(yearFilter, monthFilter) : [];

  const yearOptions: FilterSelectOption<string>[] = years.map(year => ({
    value: year,
    label: year,
  }));

  const monthOptions: FilterSelectOption<string | null>[] = [
    {value: null, label: 'Todos'},
    ...MONTH_KEYS.map((key, index) => ({
      value: key,
      label: capitalize(MONTH_NAMES[index]),
    })),
  ];

  const weekOptions: FilterSelectOption<string | null>[] = [
    {value: null, label: 'Todas'},
    ...weeks.map(week => ({
      value: week,
      label: formatWeekShort(week),
    })),
  ];

  // Al cambiar año o mes, la semana vuelve a "Todas".
  const handleYearChange = (year: string): void => {
    setYearFilter(year);
    setWeekFilter(null);
  };

  const handleMonthChange = (month: string | null): void => {
    setMonthFilter(month);
    setWeekFilter(null);
  };

  const goToCurrentWeek = (): void => {
    setYearFilter(currentYear);
    setMonthFilter(currentMonth);
    setWeekFilter(currentWeekKey);
  };

  const filteredAssignments = assignments.filter(assignment => {
    const weekKey = getWeekKey(assignment.date);

    return (
      weekKey.slice(0, 4) === yearFilter &&
      (monthFilter === null || weekKey.slice(5, 7) === monthFilter) &&
      (weekFilter === null || weekKey === weekFilter)
    );
  });

  const sections = buildSections(filteredAssignments);

  const handleCreate = (): void => {
    navigation.navigate('AssignmentForm');
  };

  const handleOpen = (assignment: SavedAssignment): void => {
    navigation.navigate('AssignmentPreview', {assignmentId: assignment.id});
  };

  const handleEdit = (assignment: SavedAssignment): void => {
    navigation.navigate('AssignmentForm', {assignmentId: assignment.id});
  };

  // Abre el formulario como asignación nueva, con los datos de esta.
  const handleDuplicate = (assignment: SavedAssignment): void => {
    navigation.navigate('AssignmentForm', {duplicateFromId: assignment.id});
  };

  // Elemento pendiente de confirmar en el diálogo de eliminar.
  const [pendingDelete, setPendingDelete] = useState<SavedAssignment | null>(null);

  const handleDelete = (assignment: SavedAssignment): void => {
    setPendingDelete(assignment);
  };

  const confirmDelete = (): void => {
    const assignment = pendingDelete;
    setPendingDelete(null);

    if (!assignment) {
      return;
    }

    deleteAssignment(assignment.id)
      .then(() =>
        showMessage('Asignación eliminada', {
          actionLabel: 'Deshacer',
          onAction: () => {
            restoreAssignment(assignment).catch(error =>
              console.error('Error restoring assignment:', error),
            );
          },
        }),
      )
      .catch(error => {
        console.error('Error deleting assignment:', error);
        showMessage('No se pudo eliminar la asignación');
      });
  };

  const hasAssignments = assignments.length > 0;

  let emptyTitle = 'No hay asignaciones creadas';
  let emptyDescription =
    'Comienza creando tu primera asignación. Se guardará en tu dispositivo para que puedas consultarla o editarla cuando quieras.';

  if (hasAssignments) {
    emptyDescription =
      'Elige otra semana o mes, o crea una nueva asignación.';

    if (weekFilter) {
      emptyTitle = 'Sin asignaciones esta semana';
    } else if (monthFilter) {
      emptyTitle = 'Sin asignaciones este mes';
    } else {
      emptyTitle = 'Sin asignaciones este año';
    }
  }

  const renderEmptyState = (): React.JSX.Element => (
    <View style={styles.emptyState}>
      <MaterialDesignIcons
        name="clipboard-text-search-outline"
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
          Asignaciones
        </Text>

        {hasAssignments ? (
          <Text variant="bodyMedium" style={styles.headerSubtitle}>
            {assignments.length}{' '}
            {assignments.length === 1
              ? 'asignación guardada'
              : 'asignaciones guardadas'}
          </Text>
        ) : null}
      </View>

      {hasAssignments ? (
        <View style={styles.filters}>
          <View style={styles.filtersRow}>
            <FilterSelect
              label="Mes"
              value={monthFilter}
              options={monthOptions}
              onChange={handleMonthChange}
              style={styles.flexField}
            />

            <FilterSelect
              label="Año"
              value={yearFilter}
              options={yearOptions}
              onChange={handleYearChange}
              style={styles.yearField}
            />

            <IconButton
              icon="calendar-today"
              mode="outlined"
              size={22}
              iconColor={colors.primary}
              disabled={isOnCurrentWeek}
              style={styles.todayButton}
              onPress={goToCurrentWeek}
              accessibilityLabel="Ir a la semana actual"
            />
          </View>

          {monthFilter ? (
            <FilterSelect
              label="Semana"
              value={weekFilter}
              options={weekOptions}
              onChange={setWeekFilter}
            />
          ) : null}
        </View>
      ) : null}

      {isLoading ? (
        <ActivityIndicator style={styles.loader} />
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={item => item.key}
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
            <AssignmentGroupCard
              group={item}
              isPast={item.assignments.every(
                assignment => assignment.date < todayKey,
              )}
              onOpen={handleOpen}
              onEdit={handleEdit}
              onDuplicate={handleDuplicate}
              onDelete={handleDelete}
              onStatusChange={(assignment, status) =>
                setAssignmentStatus(assignment.id, status)
              }
            />
          )}
        />
      )}

      <FAB
        icon="plus"
        label="Crear asignación"
        style={[styles.fab, {backgroundColor: theme.colors.primary}]}
        color={theme.colors.onPrimary}
        onPress={handleCreate}
      />

      <ConfirmDialog
        visible={pendingDelete !== null}
        destructive
        icon="delete-alert-outline"
        title="¿Eliminar asignación?"
        message={
          pendingDelete ? (
            <>
              Se eliminará la asignación de{' '}
              <Text style={styles.dialogEmphasis}>
                {pendingDelete.name}
              </Text>{' '}
              para el {formatInvitationDate(pendingDelete.date)}.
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

  filters: {
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 4,
  },

  filtersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  flexField: {
    flex: 1,
  },

  yearField: {
    width: 104,
  },

  todayButton: {
    margin: 0,
    width: 52,
    height: 52,
    borderRadius: 12,
    borderColor: colors.fieldBorder,
    backgroundColor: colors.surface,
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

  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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

  title: {
    fontSize: 19,
    lineHeight: 26,
    fontWeight: '700',
    marginTop: 4,
    marginBottom: 4,
  },

  roomBlock: {
    gap: 8,
    paddingVertical: 10,
    borderRadius: 12,
  },

  roomBlockDivider: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.outlineVariant,
    borderRadius: 0,
    marginTop: 4,
    paddingTop: 14,
  },

  roomBlockPressed: {
    opacity: 0.6,
  },

  roomHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },

  roomLabel: {
    color: colors.textLabel,
    fontWeight: '600',
  },

  personRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  personIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primarySofter,
    justifyContent: 'center',
    alignItems: 'center',
  },

  personName: {
    flex: 1,
    color: colors.onSurface,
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
