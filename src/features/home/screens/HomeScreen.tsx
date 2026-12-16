import React, {useMemo} from 'react';

import {Pressable, ScrollView, StyleSheet, View} from 'react-native';

import {Card, Text, useTheme} from 'react-native-paper';

import {useSafeAreaInsets} from 'react-native-safe-area-context';

import MaterialDesignIcons from '@react-native-vector-icons/material-design-icons';

import moment from 'moment';
import 'moment/locale/es';

import {useInvitations} from '../../invitations/context/InvitationsContext';
import {useAssignments} from '../../assignments/context/AssignmentsContext';
import {useSettings} from '../../settings/context/SettingsContext';
import {getInvitationKind} from '../../invitations/utils/invitation.kind';
import {
  formatWeekTitle,
  getWeekKey,
} from '../../assignments/utils/week.utils';

import type {SavedInvitation} from '../../invitations/models/invitation.types';
import type {
  AssignmentRoom,
  SavedAssignment,
} from '../../assignments/models/assignment.types';
import type {HomeScreenProps} from '../../../navigation/navigation.types';
import {makeStyles, useAppTheme} from '../../../theme';
import {getStatus, type ShareStatus} from '../../../shared/status/status';
import {StatusChip} from '../../../shared/status/StatusChip';

type IconName = React.ComponentProps<typeof MaterialDesignIcons>['name'];

/** Cuántos discursos próximos se muestran en el Inicio. */
const UPCOMING_LIMIT = 3;

/** Letra corta de cada sala: A = Principal, B = Auxiliar. */
const ROOM_LETTER: Record<AssignmentRoom, string> = {
  Principal: 'A',
  Auxiliar: 'B',
};

const ROOM_ORDER: Record<AssignmentRoom, number> = {
  Principal: 0,
  Auxiliar: 1,
};

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function getGreeting(hour: number): string {
  if (hour < 12) {
    return 'Buenos días';
  }

  if (hour < 19) {
    return 'Buenas tardes';
  }

  return 'Buenas noches';
}

interface InterventionGroup {
  intervention: string;
  assignments: SavedAssignment[];
}

/** Junta por intervención las asignaciones de la semana, ordenadas por número. */
function groupByIntervention(
  assignments: SavedAssignment[],
): InterventionGroup[] {
  const map = new Map<string, SavedAssignment[]>();

  assignments.forEach(assignment => {
    map.set(assignment.intervention, [
      ...(map.get(assignment.intervention) ?? []),
      assignment,
    ]);
  });

  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b, 'es', {numeric: true}))
    .map(([intervention, items]) => ({
      intervention,
      assignments: [...items].sort(
        (a, b) => ROOM_ORDER[a.room] - ROOM_ORDER[b.room],
      ),
    }));
}

/* ---------- Piezas de la pantalla ---------- */

interface SectionHeaderProps {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
}

function SectionHeader({
  title,
  actionLabel,
  onAction,
}: SectionHeaderProps): React.JSX.Element {
  const {colors} = useAppTheme();
  const styles = useStyles();
  return (
    <View style={styles.sectionHeader}>
      <Text variant="titleMedium" style={styles.sectionTitle}>
        {title}
      </Text>

      {actionLabel && onAction ? (
        <Pressable
          onPress={onAction}
          hitSlop={8}
          accessibilityRole="button"
          style={styles.sectionAction}>
          <Text variant="labelLarge" style={styles.sectionActionText}>
            {actionLabel}
          </Text>
          <MaterialDesignIcons name="chevron-right" size={18} color={colors.primary} />
        </Pressable>
      ) : null}
    </View>
  );
}

interface QuickActionProps {
  icon: IconName;
  label: string;
  onPress: () => void;
}

function QuickAction({
  icon,
  label,
  onPress,
}: QuickActionProps): React.JSX.Element {
  const {colors} = useAppTheme();
  const styles = useStyles();
  return (
    <Card mode="contained" style={styles.quickAction} onPress={onPress}>
      <Card.Content style={styles.quickActionContent}>
        <View style={styles.quickActionIcon}>
          <MaterialDesignIcons name={icon} size={24} color={colors.onHero} />
        </View>
        <Text variant="titleSmall" style={styles.quickActionLabel}>
          {label}
        </Text>
      </Card.Content>
    </Card>
  );
}

interface EmptyRowProps {
  icon: IconName;
  text: string;
}

function EmptyRow({icon, text}: EmptyRowProps): React.JSX.Element {
  const {colors} = useAppTheme();
  const styles = useStyles();
  return (
    <View style={styles.emptyRow}>
      <MaterialDesignIcons name={icon} size={22} color={colors.onSurfaceVariant} />
      <Text variant="bodyMedium" style={styles.emptyRowText}>
        {text}
      </Text>
    </View>
  );
}

interface UpcomingDiscourseRowProps {
  invitation: SavedInvitation;
  isLast: boolean;
  onPress: () => void;
  onStatusChange: (status: ShareStatus) => void;
}

function UpcomingDiscourseRow({
  invitation,
  isLast,
  onPress,
  onStatusChange,
}: UpcomingDiscourseRowProps): React.JSX.Element {
  const {colors} = useAppTheme();
  const styles = useStyles();
  const date = moment(invitation.speechDate).locale('es');

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({pressed}) => [
        styles.listRow,
        !isLast && styles.listRowDivider,
        pressed && styles.pressed,
      ]}>
      <View style={styles.dateBlock}>
        <Text style={styles.dateDay}>{date.format('D')}</Text>
        <Text style={styles.dateMonth}>
          {date.format('MMM').replace('.', '').toUpperCase()}
        </Text>
      </View>

      <View style={styles.listRowContent}>
        <Text variant="titleSmall" numberOfLines={1} style={styles.rowTitle}>
          {invitation.topic}
        </Text>
        <Text variant="bodySmall" numberOfLines={1} style={styles.rowSubtitle}>
          {invitation.speakerName}
        </Text>
        <Text variant="bodySmall" numberOfLines={1} style={styles.rowSubtitle}>
          {invitation.speakerCongregation}
        </Text>
      </View>

      <StatusChip
        compact
        status={getStatus(invitation)}
        onChange={onStatusChange}
      />

      <MaterialDesignIcons name="chevron-right" size={22} color={colors.onSurfaceVariant} />
    </Pressable>
  );
}

interface WeekAssignmentRowProps {
  group: InterventionGroup;
  isLast: boolean;
  onOpen: (assignment: SavedAssignment) => void;
  onStatusChange: (assignment: SavedAssignment, status: ShareStatus) => void;
}

function WeekAssignmentRow({
  group,
  isLast,
  onOpen,
  onStatusChange,
}: WeekAssignmentRowProps): React.JSX.Element {
  const {colors} = useAppTheme();
  const styles = useStyles();
  return (
    <View style={[styles.weekGroup, !isLast && styles.listRowDivider]}>
      <Text variant="titleSmall" style={styles.rowTitle}>
        {group.intervention}
      </Text>

      {group.assignments.map(assignment => (
        <Pressable
          key={assignment.id}
          onPress={() => onOpen(assignment)}
          accessibilityRole="button"
          accessibilityLabel={`Ver asignación de ${assignment.name}, sala ${assignment.room.toLowerCase()}`}
          style={({pressed}) => [styles.weekPerson, pressed && styles.pressed]}>
          <View style={styles.roomTag}>
            <Text style={styles.roomTagText}>
              {ROOM_LETTER[assignment.room]}
            </Text>
          </View>

          <Text
            variant="bodyMedium"
            numberOfLines={1}
            style={styles.weekPersonText}>
            {assignment.helper
              ? `${assignment.name} - ${assignment.helper}`
              : assignment.name}
          </Text>

          <StatusChip
            compact
            status={getStatus(assignment)}
            onChange={status => onStatusChange(assignment, status)}
          />

          <MaterialDesignIcons name="chevron-right" size={20} color={colors.onSurfaceVariant} />
        </Pressable>
      ))}
    </View>
  );
}

/* ---------- Pantalla ---------- */

export function HomeScreen({navigation}: HomeScreenProps): React.JSX.Element {
  const styles = useStyles();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const {invitations, setInvitationStatus} = useInvitations();
  const {assignments, setAssignmentStatus} = useAssignments();
  const {settings} = useSettings();
  const myCongregation = settings.congregation.name;

  const now = moment().locale('es');
  const todayKey = now.format('YYYY-MM-DD');
  const currentWeekKey = getWeekKey(todayKey);

  const upcomingDiscourses = useMemo(
    () =>
      invitations
        // Solo los discursos en mi congregación, sin las salidas.
        .filter(
          invitation =>
            invitation.speechDate >= todayKey &&
            getInvitationKind(invitation, myCongregation) !== 'outgoing',
        )
        .sort((a, b) =>
          `${a.speechDate} ${a.speechTime}`.localeCompare(
            `${b.speechDate} ${b.speechTime}`,
          ),
        )
        .slice(0, UPCOMING_LIMIT),
    [invitations, todayKey, myCongregation],
  );

  const weekGroups = useMemo(
    () =>
      groupByIntervention(
        assignments.filter(
          assignment => getWeekKey(assignment.date) === currentWeekKey,
        ),
      ),
    [assignments, currentWeekKey],
  );

  // Se abren dentro de la pestaña Inicio, así "atrás" regresa aquí.
  const goToNewInvitation = (): void => {
    navigation.navigate('InvitationForm');
  };

  const goToNewAssignment = (): void => {
    navigation.navigate('AssignmentForm');
  };

  const openInvitation = (invitation: SavedInvitation): void => {
    navigation.navigate('InvitationPreview', {invitationId: invitation.id});
  };

  const openAssignment = (assignment: SavedAssignment): void => {
    navigation.navigate('AssignmentPreview', {assignmentId: assignment.id});
  };

  return (
    <ScrollView
      style={[styles.screen, {backgroundColor: theme.colors.background}]}
      contentContainerStyle={[
        styles.container,
        {paddingTop: insets.top + 16},
      ]}
      showsVerticalScrollIndicator={false}>
      {/* SALUDO */}

      <Text variant="headlineMedium" style={styles.greeting}>
        {getGreeting(now.hour())}
      </Text>
      <Text variant="bodyLarge" style={styles.today}>
        {capitalize(now.format('dddd D [de] MMMM'))}
      </Text>

      {/* ACCIONES RÁPIDAS */}

      <View style={styles.quickActions}>
        <QuickAction
          icon="account-plus-outline"
          label="Nueva asignación"
          onPress={goToNewAssignment}
        />
        <QuickAction
          icon="file-document-plus-outline"
          label="Nueva invitación"
          onPress={goToNewInvitation}
        />
      </View>

      {/* ASIGNACIONES DE ESTA SEMANA */}

      <SectionHeader
        title="Asignaciones de esta semana"
        actionLabel="Ver todas"
        onAction={() =>
          navigation.navigate('AssignmentsStack', {screen: 'Assignments'})
        }
      />
      <Text variant="bodySmall" style={styles.sectionSubtitle}>
        {formatWeekTitle(currentWeekKey)}
      </Text>

      <Card mode="contained" style={styles.panel}>
        {weekGroups.length > 0 ? (
          weekGroups.map((group, index) => (
            <WeekAssignmentRow
              key={group.intervention}
              group={group}
              isLast={index === weekGroups.length - 1}
              onOpen={openAssignment}
              onStatusChange={(assignment, status) =>
                setAssignmentStatus(assignment.id, status)
              }
            />
          ))
        ) : (
          <EmptyRow
            icon="calendar-week-outline"
            text="No hay asignaciones esta semana."
          />
        )}
      </Card>

      {/* PRÓXIMOS DISCURSOS */}

      <SectionHeader
        title="Próximos discursos públicos"
        actionLabel="Ver todos"
        onAction={() =>
          navigation.navigate('DiscoursesStack', {screen: 'Discourses'})
        }
      />

      <Card mode="contained" style={styles.panel}>
        {upcomingDiscourses.length > 0 ? (
          upcomingDiscourses.map((invitation, index) => (
            <UpcomingDiscourseRow
              key={invitation.id}
              invitation={invitation}
              isLast={index === upcomingDiscourses.length - 1}
              onPress={() => openInvitation(invitation)}
              onStatusChange={status =>
                setInvitationStatus(invitation.id, status)
              }
            />
          ))
        ) : (
          <EmptyRow
            icon="calendar-blank-outline"
            text="No hay discursos próximos."
          />
        )}
      </Card>
    </ScrollView>
  );
}

const useStyles = makeStyles(colors => ({
  screen: {
    flex: 1,
  },

  container: {
    paddingHorizontal: 20,
    paddingBottom: 32,
  },

  greeting: {
    fontWeight: '700',
  },

  today: {
    marginTop: 2,
    color: colors.onSurfaceVariant,
  },

  quickActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },

  quickAction: {
    flex: 1,
    borderRadius: 20,
    backgroundColor: colors.hero,
  },

  quickActionContent: {
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 18,
  },

  quickActionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  quickActionLabel: {
    color: colors.onHero,
    fontWeight: '700',
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 28,
    marginBottom: 10,
  },

  sectionTitle: {
    fontWeight: '700',
  },

  sectionSubtitle: {
    color: colors.onSurfaceVariant,
    marginTop: -6,
    marginBottom: 10,
  },

  sectionAction: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  sectionActionText: {
    color: colors.primary,
    fontWeight: '600',
  },

  panel: {
    borderRadius: 20,
    backgroundColor: colors.surface,
    paddingHorizontal: 16,
  },

  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
  },

  listRowDivider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.outlineVariant,
  },

  listRowContent: {
    flex: 1,
    gap: 2,
  },

  pressed: {
    opacity: 0.6,
  },

  dateBlock: {
    width: 52,
    height: 56,
    borderRadius: 14,
    backgroundColor: colors.primarySofter,
    justifyContent: 'center',
    alignItems: 'center',
  },

  dateDay: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.accent,
    lineHeight: 24,
  },

  dateMonth: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.accent,
    letterSpacing: 0.5,
  },

  rowTitle: {
    fontWeight: '700',
  },

  rowSubtitle: {
    color: colors.onSurfaceVariant,
  },

  weekGroup: {
    paddingVertical: 14,
    gap: 6,
  },

  weekPerson: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 4,
  },

  roomTag: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: colors.accentContainer,
  },

  roomTagText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.accent,
  },

  weekPersonText: {
    flex: 1,
    color: colors.onSurface,
  },

  emptyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 18,
  },

  emptyRowText: {
    color: colors.onSurfaceVariant,
  },
}));
