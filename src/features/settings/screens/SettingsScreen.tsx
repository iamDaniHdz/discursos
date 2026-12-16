import React from 'react';

import {ScrollView, StyleSheet} from 'react-native';

import {Card, Divider, Text, useTheme} from 'react-native-paper';

import {BackupSection} from '../../backup/components/BackupSection';
import {SettingsLinkRow} from '../components/SettingsLinkRow';
import {useSettings} from '../context/SettingsContext';
import {APP_VERSION, WEEK_DAYS} from '../constants/settings.constants';
import {formatDisplayTime} from '../../invitations/utils/date.utils';

import type {CongregationSettings, WeekDay} from '../models/settings.types';
import type {SettingsScreenProps} from '../../../navigation/navigation.types';

function formatMeeting(day: WeekDay | null, time: string): string | null {
  if (!day) {
    return null;
  }

  const label = WEEK_DAYS.find(item => item.value === day)?.label ?? '';

  return time ? `${label} ${formatDisplayTime(time)}` : label;
}

/** "Martes 7:00 p. m. · Sábado 7:00 p. m." */
function describeCongregation(congregation: CongregationSettings): string {
  const meetings = [
    formatMeeting(congregation.midweekDay, congregation.midweekTime),
    formatMeeting(congregation.weekendDay, congregation.weekendTime),
  ].filter(Boolean);

  return meetings.length > 0
    ? meetings.join(' · ')
    : 'Agrega los días y horarios de las reuniones.';
}

export function SettingsScreen({
  navigation,
}: SettingsScreenProps): React.JSX.Element {
  const theme = useTheme();
  const {settings} = useSettings();
  const {congregation} = settings;

  return (
    <ScrollView
      style={[styles.screen, {backgroundColor: theme.colors.background}]}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}>
      <Text variant="headlineMedium" style={styles.title}>
        Ajustes
      </Text>

      <Text variant="bodyMedium" style={styles.subtitle}>
        Adapta la app a tu congregación
      </Text>

      <Text variant="titleMedium" style={styles.sectionTitle}>
        General
      </Text>

      <Card mode="contained" style={styles.card}>
        <Card.Content>
          <SettingsLinkRow
            icon="home-city-outline"
            title={congregation.name || 'Mi congregación'}
            description={
              congregation.name
                ? describeCongregation(congregation)
                : 'Configúrala para llenar las invitaciones y proponer fechas.'
            }
            onPress={() => navigation.navigate('CongregationSettings')}
          />

          <Divider style={styles.divider} />

          <SettingsLinkRow
            icon="message-text-outline"
            title="Mensajes para compartir"
            description="El texto que acompaña a las invitaciones y asignaciones."
            onPress={() => navigation.navigate('MessageSettings')}
          />
        </Card.Content>
      </Card>

      <Text
        variant="titleMedium"
        style={[styles.sectionTitle, styles.sectionSpacing]}>
        Respaldo
      </Text>

      <BackupSection />

      <Text
        variant="titleMedium"
        style={[styles.sectionTitle, styles.sectionSpacing]}>
        Información
      </Text>

      <Card mode="contained" style={styles.card}>
        <Card.Content>
          <SettingsLinkRow
            icon="information-outline"
            title="Acerca de Discursos"
            description={`Versión ${APP_VERSION}`}
            onPress={() => navigation.navigate('About')}
          />
        </Card.Content>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },

  container: {
    flexGrow: 1,
    padding: 24,
    paddingTop: 0,
    paddingBottom: 40,
  },

  title: {
    marginTop: 16,
    fontWeight: '700',
  },

  subtitle: {
    marginTop: 8,
    marginBottom: 8,
    opacity: 0.7,
  },

  sectionTitle: {
    marginTop: 10,
    marginBottom: 10,
    fontWeight: '600',
  },

  sectionSpacing: {
    marginTop: 20,
  },

  card: {
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
  },

  divider: {
    marginVertical: 16,
  },
});
