import React, {useMemo, useState} from 'react';

import {Alert, SectionList, StyleSheet, View} from 'react-native';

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

import {formatInvitationDate} from '../../invitations/components/InvitationCard';
import {useAssignments} from '../context/AssignmentsContext';

import type {SavedAssignment} from '../models/assignment.types';
import type {AssignmentsScreenProps} from '../../../navigation/navigation.types';

/** Colores del menú de cada tarjeta, en la gama azul de la app. */
const MENU_ITEM_THEME = {colors: {onSurfaceVariant: '#345995'}};

interface AssignmentSection {
  title: string;
  data: SavedAssignment[];
}

function getTodayKey(): string {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');

  return `${today.getFullYear()}-${month}-${day}`;
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/*
 * Agrupa por mes: primero el mes actual y los siguientes (del más
 * cercano al más lejano) y después los anteriores (del más reciente
 * al más antiguo), igual que el listado de Discursos.
 */
function buildSections(assignments: SavedAssignment[]): AssignmentSection[] {
  const currentMonthKey = getTodayKey().slice(0, 7);
  const groups = new Map<string, SavedAssignment[]>();

  assignments.forEach(assignment => {
    const key = assignment.date.slice(0, 7);
    groups.set(key, [...(groups.get(key) ?? []), assignment]);
  });

  const keys = Array.from(groups.keys());

  const upcomingKeys = keys
    .filter(key => key >= currentMonthKey)
    .sort((a, b) => a.localeCompare(b));

  const pastKeys = keys
    .filter(key => key < currentMonthKey)
    .sort((a, b) => b.localeCompare(a));

  const toSection = (key: string, isPast: boolean): AssignmentSection => ({
    title: capitalize(moment(`${key}-01`).locale('es').format('MMMM YYYY')),
    data: (groups.get(key) ?? []).sort((a, b) =>
      isPast ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date),
    ),
  });

  return [
    ...upcomingKeys.map(key => toSection(key, false)),
    ...pastKeys.map(key => toSection(key, true)),
  ];
}

interface AssignmentListItemProps {
  assignment: SavedAssignment;
  isPast: boolean;
  onEdit: () => void;
  onDelete: () => void;
}

function AssignmentListItem({
  assignment,
  isPast,
  onEdit,
  onDelete,
}: AssignmentListItemProps): React.JSX.Element {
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
      onPress={onEdit}>
      <Card.Content style={styles.cardContent}>
        <View style={styles.cardHeader}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>Sala {assignment.room}</Text>
          </View>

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
              leadingIcon="pencil-outline"
              title="Editar"
              theme={MENU_ITEM_THEME}
              titleStyle={styles.cardMenuText}
              onPress={closeMenuAnd(onEdit)}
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

        <Text variant="titleMedium" style={styles.title} numberOfLines={2}>
          {assignment.intervention}
        </Text>

        <View style={styles.metaRow}>
          <MaterialDesignIcons
            name="account-outline"
            size={16}
            color={theme.colors.outline}
          />
          <Text variant="bodyMedium" style={styles.metaText} numberOfLines={1}>
            {assignment.name}
          </Text>
        </View>

        {assignment.helper ? (
          <View style={styles.metaRow}>
            <MaterialDesignIcons
              name="account-multiple-outline"
              size={16}
              color={theme.colors.outline}
            />
            <Text
              variant="bodyMedium"
              style={styles.metaText}
              numberOfLines={1}>
              {assignment.helper}
            </Text>
          </View>
        ) : null}

        <View style={styles.metaRow}>
          <MaterialDesignIcons
            name="calendar-outline"
            size={16}
            color={theme.colors.outline}
          />
          <Text variant="bodyMedium" style={styles.metaText}>
            {formatInvitationDate(assignment.date)}
          </Text>
        </View>
      </Card.Content>
    </Card>
  );
}

export function AssignmentsScreen({
  navigation,
}: AssignmentsScreenProps): React.JSX.Element {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const {assignments, isLoading, deleteAssignment} = useAssignments();

  const sections = useMemo(() => buildSections(assignments), [assignments]);
  const todayKey = getTodayKey();

  const handleCreate = (): void => {
    navigation.navigate('AssignmentForm');
  };

  const handleEdit = (assignment: SavedAssignment): void => {
    navigation.navigate('AssignmentForm', {assignmentId: assignment.id});
  };

  const handleDelete = (assignment: SavedAssignment): void => {
    Alert.alert(
      'Eliminar asignación',
      `¿Eliminar la asignación de ${assignment.name} para el ${formatInvitationDate(assignment.date)}?`,
      [
        {text: 'Cancelar', style: 'cancel'},
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => {
            deleteAssignment(assignment.id).catch(error =>
              console.error('Error deleting assignment:', error),
            );
          },
        },
      ],
    );
  };

  const renderEmptyState = (): React.JSX.Element => (
    <View style={styles.emptyState}>
      <MaterialDesignIcons
        name="clipboard-text-search-outline"
        size={80}
        color={theme.colors.primary}
        style={styles.emptyIcon}
      />

      <Text variant="headlineSmall" style={styles.emptyTitle}>
        No hay asignaciones creadas
      </Text>

      <Text variant="bodyMedium" style={styles.emptyDescription}>
        Comienza creando tu primera asignación. Se guardará en tu dispositivo
        para que puedas consultarla o editarla cuando quieras.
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

        {assignments.length > 0 ? (
          <Text variant="bodyMedium" style={styles.headerSubtitle}>
            {assignments.length}{' '}
            {assignments.length === 1
              ? 'asignación guardada'
              : 'asignaciones guardadas'}
          </Text>
        ) : null}
      </View>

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
            <AssignmentListItem
              assignment={item}
              isPast={item.date < todayKey}
              onEdit={() => handleEdit(item)}
              onDelete={() => handleDelete(item)}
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
    </View>
  );
}

const styles = StyleSheet.create({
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
    backgroundColor: '#FFFFFF',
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

  badge: {
    backgroundColor: '#DAE2FB',
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 16,
  },

  badgeText: {
    color: '#1849DC',
    fontWeight: '700',
    fontSize: 12,
    letterSpacing: 0.5,
  },

  cardMenu: {
    backgroundColor: '#EDF1FD',
    borderRadius: 12,
  },

  cardMenuText: {
    color: '#1A1B20',
  },

  menuButton: {
    margin: 0,
    marginRight: -8,
  },

  title: {
    fontWeight: '700',
    marginBottom: 4,
  },

  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  metaText: {
    flex: 1,
    color: '#5F6170',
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

  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
  },
});
