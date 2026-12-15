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

import {useInvitations} from '../context/InvitationsContext';
import {
  formatInvitationDate,
  formatInvitationTime,
} from '../components/InvitationCard';

import type {SavedInvitation} from '../models/invitation.types';
import type {DiscoursesScreenProps} from '../../../navigation/navigation.types';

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

function buildSections(invitations: SavedInvitation[]): InvitationSection[] {
  const todayKey = getTodayKey();

  const upcoming = invitations
    .filter(invitation => invitation.speechDate >= todayKey)
    .sort(compareBySchedule);

  const past = invitations
    .filter(invitation => invitation.speechDate < todayKey)
    .sort((a, b) => compareBySchedule(b, a));

  const sections: InvitationSection[] = [];

  if (upcoming.length > 0) {
    sections.push({title: 'Próximos', data: upcoming});
  }

  if (past.length > 0) {
    sections.push({title: 'Anteriores', data: past});
  }

  return sections;
}

interface InvitationListItemProps {
  invitation: SavedInvitation;
  isPast: boolean;
  onOpen: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

function InvitationListItem({
  invitation,
  isPast,
  onOpen,
  onEdit,
  onDelete,
}: InvitationListItemProps): React.JSX.Element {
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
            <Text style={styles.badgeText}>
              Bosquejo {invitation.speechNumber}
            </Text>
          </View>

          <Menu
            visible={menuVisible}
            onDismiss={() => setMenuVisible(false)}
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
              onPress={closeMenuAnd(onOpen)}
            />
            <Menu.Item
              leadingIcon="pencil-outline"
              title="Editar"
              onPress={closeMenuAnd(onEdit)}
            />
            <Menu.Item
              leadingIcon="delete-outline"
              title="Eliminar"
              titleStyle={{color: theme.colors.error}}
              onPress={closeMenuAnd(onDelete)}
            />
          </Menu>
        </View>

        <Text variant="titleMedium" style={styles.topic} numberOfLines={2}>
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
        </View>

        <View style={styles.metaRow}>
          <MaterialDesignIcons
            name="account-group-outline"
            size={16}
            color={theme.colors.outline}
          />
          <Text variant="bodyMedium" style={styles.metaText} numberOfLines={1}>
            {invitation.speakerCongregation}
          </Text>
        </View>

        <View style={styles.metaRow}>
          <MaterialDesignIcons
            name="calendar-outline"
            size={16}
            color={theme.colors.outline}
          />
          <Text variant="bodyMedium" style={styles.metaText}>
            {formatInvitationDate(invitation.speechDate)} ·{' '}
            {formatInvitationTime(invitation.speechTime)}
          </Text>
        </View>
      </Card.Content>
    </Card>
  );
}

export function DiscoursesScreen({
  navigation,
}: DiscoursesScreenProps): React.JSX.Element {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const {invitations, isLoading, deleteInvitation} = useInvitations();

  const sections = useMemo(() => buildSections(invitations), [invitations]);
  const todayKey = getTodayKey();

  const handleCreate = (): void => {
    navigation.navigate('InvitationForm');
  };

  const handleOpen = (invitation: SavedInvitation): void => {
    navigation.navigate('InvitationPreview', {invitationId: invitation.id});
  };

  const handleEdit = (invitation: SavedInvitation): void => {
    navigation.navigate('InvitationForm', {invitationId: invitation.id});
  };

  const handleDelete = (invitation: SavedInvitation): void => {
    Alert.alert(
      'Eliminar invitación',
      `¿Eliminar la invitación de ${invitation.speakerName} para el ${formatInvitationDate(invitation.speechDate)}?`,
      [
        {text: 'Cancelar', style: 'cancel'},
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => {
            deleteInvitation(invitation.id).catch(error =>
              console.error('Error deleting invitation:', error),
            );
          },
        },
      ],
    );
  };

  const renderEmptyState = (): React.JSX.Element => (
    <View style={styles.emptyState}>
      <MaterialDesignIcons
        name="book-search-outline"
        size={80}
        color={theme.colors.primary}
        style={styles.emptyIcon}
      />

      <Text variant="headlineSmall" style={styles.emptyTitle}>
        No hay invitaciones creadas
      </Text>

      <Text variant="bodyMedium" style={styles.emptyDescription}>
        Comienza creando tu primera invitación. Se guardará en tu dispositivo
        para que puedas verla, editarla o compartirla cuando quieras.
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
              isPast={item.speechDate < todayKey}
              onOpen={() => handleOpen(item)}
              onEdit={() => handleEdit(item)}
              onDelete={() => handleDelete(item)}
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

  menuButton: {
    margin: 0,
    marginRight: -8,
  },

  topic: {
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
