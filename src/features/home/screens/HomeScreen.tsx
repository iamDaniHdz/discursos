import React, {useMemo} from 'react';

import {Pressable, ScrollView, StyleSheet, View} from 'react-native';

import {Card, Text, useTheme} from 'react-native-paper';

import {useSafeAreaInsets} from 'react-native-safe-area-context';

import MaterialDesignIcons from '@react-native-vector-icons/material-design-icons';

import moment from 'moment';
import 'moment/locale/es';

import {useInvitations} from '../../invitations/context/InvitationsContext';
import {formatInvitationTime} from '../../invitations/components/InvitationCard';
import {useAssignments} from '../../assignments/context/AssignmentsContext';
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

type IconName = React.ComponentProps<typeof MaterialDesignIcons>['name'];

const PRIMARY = '#345995';
const ACCENT = '#1849DC';
const MUTED = '#5F6170';

/** Cuántos discursos próximos se muestran en el Inicio. */
const UPCOMING_LIMIT = 3;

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
          <MaterialDesignIcons name="chevron-right" size={18} color={PRIMARY} />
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
  return (
    <Card mode="contained" style={styles.quickAction} onPress={onPress}>
      <Card.Content style={styles.quickActionContent}>
        <View style={styles.quickActionIcon}>
          <MaterialDesignIcons name={icon} size={24} color="#FFFFFF" />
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
  return (
    <View style={styles.emptyRow}>
      <MaterialDesignIcons name={icon} size={22} color={MUTED} />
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
}

function UpcomingDiscourseRow({
  invitation,
  isLast,
  onPress,
}: UpcomingDiscourseRowProps): React.JSX.Element {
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
          {invitation.speakerName} · {invitation.hostCongregation}
        </Text>
        <Text variant="bodySmall" style={styles.rowSubtitle}>
          {capitalize(date.format('dddd'))},{' '}
          {formatInvitationTime(invitation.speechTime)}
        </Text>
      </View>

      <MaterialDesignIcons name="chevron-right" size={22} color={MUTED} />
    </Pressable>
  );
}

interface WeekAssignmentRowProps {
  group: InterventionGroup;
  isLast: boolean;
  onOpen: (assignment: SavedAssignment) => void;
}

function WeekAssignmentRow({
  group,
  isLast,
  onOpen,
}: WeekAssignmentRowProps): React.JSX.Element {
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
          accessibilityLabel={`Ver asignación de ${assignment.name}`}
          style={({pressed}) => [styles.weekPerson, pressed && styles.pressed]}>
          <View style={styles.roomTag}>
            <Text style={styles.roomTagText}>{assignment.room}</Text>
          </View>

          <Text
            variant="bodyMedium"
            numberOfLines={1}
            style={styles.weekPersonText}>
            {assignment.helper
              ? `${assignment.name} y ${assignment.helper}`
              : assignment.name}
          </Text>

          <MaterialDesignIcons name="chevron-right" size={20} color={MUTED} />
        </Pressable>
      ))}
    </View>
  );
}

/* ---------- Pantalla ---------- */

export function HomeScreen({navigation}: HomeScreenProps): React.JSX.Element {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const {invitations} = useInvitations();
  const {assignments} = useAssignments();

  const now = moment().locale('es');
  const todayKey = now.format('YYYY-MM-DD');
  const currentWeekKey = getWeekKey(todayKey);

  const upcomingDiscourses = useMemo(
    () =>
      invitations
        .filter(invitation => invitation.speechDate >= todayKey)
        .sort((a, b) =>
          `${a.speechDate} ${a.speechTime}`.localeCompare(
            `${b.speechDate} ${b.speechTime}`,
          ),
        )
        .slice(0, UPCOMING_LIMIT),
    [invitations, todayKey],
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

  /*
   * Para abrir una pantalla de otra pestaña: `initial: false` deja
   * el listado de esa pestaña debajo, así "atrás" regresa a él.
   */
  const goToNewInvitation = (): void => {
    navigation.navigate('DiscoursesStack', {
      screen: 'InvitationForm',
      initial: false,
    });
  };

  const goToNewAssignment = (): void => {
    navigation.navigate('AssignmentsStack', {
      screen: 'AssignmentForm',
      initial: false,
    });
  };

  const openInvitation = (invitation: SavedInvitation): void => {
    navigation.navigate('DiscoursesStack', {
      screen: 'InvitationPreview',
      params: {invitationId: invitation.id},
      initial: false,
    });
  };

  const openAssignment = (assignment: SavedAssignment): void => {
    navigation.navigate('AssignmentsStack', {
      screen: 'AssignmentPreview',
      params: {assignmentId: assignment.id},
      initial: false,
    });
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
        title="Próximos discursos"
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

const styles = StyleSheet.create({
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
    color: MUTED,
  },

  quickActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },

  quickAction: {
    flex: 1,
    borderRadius: 20,
    backgroundColor: PRIMARY,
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
    color: '#FFFFFF',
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
    color: MUTED,
    marginTop: -6,
    marginBottom: 10,
  },

  sectionAction: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  sectionActionText: {
    color: PRIMARY,
    fontWeight: '600',
  },

  panel: {
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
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
    borderBottomColor: '#D6DDEF',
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
    backgroundColor: '#EDF1FD',
    justifyContent: 'center',
    alignItems: 'center',
  },

  dateDay: {
    fontSize: 20,
    fontWeight: '700',
    color: ACCENT,
    lineHeight: 24,
  },

  dateMonth: {
    fontSize: 11,
    fontWeight: '700',
    color: ACCENT,
    letterSpacing: 0.5,
  },

  rowTitle: {
    fontWeight: '700',
  },

  rowSubtitle: {
    color: MUTED,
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
    width: 72,
    alignItems: 'center',
    paddingVertical: 3,
    borderRadius: 10,
    backgroundColor: '#DAE2FB',
  },

  roomTagText: {
    fontSize: 11,
    fontWeight: '700',
    color: ACCENT,
  },

  weekPersonText: {
    flex: 1,
    color: '#1A1B20',
  },

  emptyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 18,
  },

  emptyRowText: {
    color: MUTED,
  },
});
