import React, {useMemo, useState} from 'react';

import {FlatList, Pressable, View} from 'react-native';

import {FAB, Icon, Searchbar, SegmentedButtons, Text} from 'react-native-paper';

import {useDirectory} from '../context/DirectoryContext';
import {matchesText} from '../utils/directory.utils';
import {WEEK_DAYS} from '../../settings/constants/settings.constants';
import {formatDisplayTime} from '../../invitations/utils/date.utils';
import {
  makeStyles,
  useAppTheme,
  useSegmentedButtonsTheme,
} from '../../../theme';

import type {
  DirectoryGroup,
  DirectorySpeaker,
} from '../models/directory.types';
import type {DirectoryScreenProps} from '../../../navigation/navigation.types';

type DirectoryTab = 'speakers' | 'groups';

/** "JP" para "Juan Pérez". */
function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(word => word[0]?.toLocaleUpperCase('es-MX'))
    .join('');
}

function formatMeeting(day: number, time: string): string | null {
  const label = WEEK_DAYS.find(item => item.value === day)?.label;

  if (!label) {
    return null;
  }

  return time ? `${label} ${formatDisplayTime(time.slice(0, 5))}` : label;
}

/** "Martes 7:00 p. m. · Sábado 7:00 p. m." o la dirección. */
function describeGroup(group: DirectoryGroup): string {
  const meetings = [
    formatMeeting(group.mm_dow, group.mm_time),
    formatMeeting(group.wm_dow, group.wm_time),
  ].filter(Boolean);

  if (meetings.length > 0) {
    return meetings.join(' · ');
  }

  return group.address.split(/\r?\n/)[0] ?? '';
}

interface DirectoryRowProps {
  title: string;
  subtitle: string;
  icon?: string;
  inactive?: boolean;
  onPress: () => void;
}

function DirectoryRow({
  title,
  subtitle,
  icon,
  inactive = false,
  onPress,
}: DirectoryRowProps): React.JSX.Element {
  const styles = useStyles();
  const {colors} = useAppTheme();

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Editar ${title}`}
      style={({pressed}) => [styles.row, pressed && styles.pressed]}>
      <View style={[styles.avatar, inactive && styles.avatarInactive]}>
        {icon ? (
          <Icon source={icon} size={20} color={colors.primary} />
        ) : (
          <Text variant="labelLarge" style={styles.avatarText}>
            {initials(title)}
          </Text>
        )}
      </View>

      <View style={styles.rowContent}>
        <View style={styles.rowTitleLine}>
          <Text
            variant="titleSmall"
            numberOfLines={1}
            style={[styles.rowTitle, inactive && styles.inactiveText]}>
            {title}
          </Text>

          {inactive ? (
            <View style={styles.badge}>
              <Text variant="labelSmall" style={styles.badgeText}>
                Inactivo
              </Text>
            </View>
          ) : null}
        </View>

        {subtitle ? (
          <Text
            variant="bodySmall"
            numberOfLines={1}
            style={styles.rowSubtitle}>
            {subtitle}
          </Text>
        ) : null}
      </View>

      <Icon source="chevron-right" size={22} color={colors.onSurfaceVariant} />
    </Pressable>
  );
}

export function DirectoryScreen({
  navigation,
}: DirectoryScreenProps): React.JSX.Element {
  const styles = useStyles();
  const {colors} = useAppTheme();
  const segmentedTheme = useSegmentedButtonsTheme();
  const {speakers, groups} = useDirectory();

  const [tab, setTab] = useState<DirectoryTab>('speakers');
  const [query, setQuery] = useState('');

  const filteredSpeakers = useMemo(
    () =>
      query.trim()
        ? speakers.filter(
            speaker =>
              matchesText(speaker.name, query) ||
              matchesText(speaker.congregation, query) ||
              matchesText(speaker.contact, query),
          )
        : speakers,
    [speakers, query],
  );

  const filteredGroups = useMemo(
    () =>
      query.trim()
        ? groups.filter(
            group =>
              matchesText(group.name, query) ||
              matchesText(group.address, query),
          )
        : groups,
    [groups, query],
  );

  const isSpeakers = tab === 'speakers';
  const total = isSpeakers ? speakers.length : groups.length;
  const count = isSpeakers ? filteredSpeakers.length : filteredGroups.length;

  const renderSpeaker = ({item}: {item: DirectorySpeaker}) => (
    <DirectoryRow
      title={item.name}
      subtitle={[item.congregation, item.contact].filter(Boolean).join(' · ')}
      inactive={!item.active}
      onPress={() => navigation.navigate('SpeakerForm', {speakerId: item.id})}
    />
  );

  const renderGroup = ({item}: {item: DirectoryGroup}) => (
    <DirectoryRow
      title={item.name}
      subtitle={describeGroup(item)}
      icon="home-city-outline"
      onPress={() => navigation.navigate('GroupForm', {groupId: item.id})}
    />
  );

  const emptyState = (
    <View style={styles.empty}>
      <Icon
        source={query.trim() ? 'magnify-close' : 'account-search-outline'}
        size={40}
        color={colors.textLabel}
      />
      <Text variant="titleSmall" style={styles.emptyTitle}>
        {query.trim()
          ? 'Sin resultados'
          : isSpeakers
          ? 'Aún no hay oradores'
          : 'Aún no hay congregaciones'}
      </Text>
      <Text variant="bodySmall" style={styles.emptyText}>
        {query.trim()
          ? 'Prueba con otro nombre.'
          : 'Agrégalos con el botón de abajo.'}
      </Text>
    </View>
  );

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <SegmentedButtons
          value={tab}
          onValueChange={value => setTab(value as DirectoryTab)}
          buttons={[
            {
              value: 'speakers',
              label: `Oradores (${speakers.length})`,
              icon: 'account-voice',
            },
            {
              value: 'groups',
              label: `Congregaciones (${groups.length})`,
              icon: 'home-city-outline',
            },
          ]}
          theme={segmentedTheme}
        />

        <Searchbar
          placeholder={
            isSpeakers ? 'Nombre, congregación o teléfono' : 'Nombre o dirección'
          }
          value={query}
          onChangeText={setQuery}
          style={styles.searchbar}
          inputStyle={styles.searchInput}
          iconColor={colors.outline}
          autoCorrect={false}
        />

        {query.trim() ? (
          <Text variant="bodySmall" style={styles.count}>
            {count} de {total}
          </Text>
        ) : null}
      </View>

      {isSpeakers ? (
        <FlatList
          data={filteredSpeakers}
          keyExtractor={item => item.id}
          renderItem={renderSpeaker}
          contentContainerStyle={styles.list}
          ListEmptyComponent={emptyState}
          keyboardShouldPersistTaps="handled"
        />
      ) : (
        <FlatList
          data={filteredGroups}
          keyExtractor={item => item.id}
          renderItem={renderGroup}
          contentContainerStyle={styles.list}
          ListEmptyComponent={emptyState}
          keyboardShouldPersistTaps="handled"
        />
      )}

      <FAB
        icon="plus"
        label={isSpeakers ? 'Agregar orador' : 'Agregar congregación'}
        style={styles.fab}
        color={colors.onPrimary}
        onPress={() =>
          navigation.navigate(isSpeakers ? 'SpeakerForm' : 'GroupForm')
        }
      />
    </View>
  );
}

const useStyles = makeStyles(colors => ({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },

  header: {
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 8,
  },

  searchbar: {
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

  count: {
    color: colors.textLabel,
    marginLeft: 4,
  },

  list: {
    flexGrow: 1,
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 4,
    // Espacio para que el botón flotante no tape el último registro.
    paddingBottom: 96,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 16,
    backgroundColor: colors.surface,
  },

  pressed: {
    opacity: 0.6,
  },

  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },

  avatarInactive: {
    opacity: 0.5,
  },

  avatarText: {
    color: colors.primary,
    fontWeight: '700',
  },

  rowContent: {
    flex: 1,
  },

  rowTitleLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  rowTitle: {
    flexShrink: 1,
    fontWeight: '700',
  },

  inactiveText: {
    color: colors.onSurfaceVariant,
  },

  rowSubtitle: {
    marginTop: 2,
    color: colors.onSurfaceVariant,
  },

  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    backgroundColor: colors.primarySofter,
  },

  badgeText: {
    color: colors.textLabel,
    fontWeight: '700',
  },

  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    gap: 6,
  },

  emptyTitle: {
    marginTop: 6,
    fontWeight: '700',
  },

  emptyText: {
    color: colors.onSurfaceVariant,
  },

  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    backgroundColor: colors.primary,
  },
}));
