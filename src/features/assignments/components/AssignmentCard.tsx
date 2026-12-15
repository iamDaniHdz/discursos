import React from 'react';

import {StyleSheet, View} from 'react-native';

import {Card, Text} from 'react-native-paper';

import MaterialDesignIcons from '@react-native-vector-icons/material-design-icons';

import moment from 'moment';
import 'moment/locale/es';

import {useSettings} from '../../settings/context/SettingsContext';

import type {AssignmentDraft} from '../models/assignment.types';

type IconName = React.ComponentProps<typeof MaterialDesignIcons>['name'];

const ACCENT_COLOR = '#1849DC';

/** "5 de enero de 2027" */
function formatLongDate(date: string): string {
  return moment(date).locale('es').format('D [de] MMMM [de] YYYY');
}

interface InfoRowProps {
  icon: IconName;
  label: string;
  value: string;
  isLast?: boolean;
}

function InfoRow({
  icon,
  label,
  value,
  isLast = false,
}: InfoRowProps): React.JSX.Element {
  return (
    <View style={[styles.row, !isLast && styles.rowDivider]}>
      <View style={styles.iconContainer}>
        <MaterialDesignIcons name={icon} size={24} color={ACCENT_COLOR} />
      </View>

      <View style={styles.rowContent}>
        <Text variant="labelMedium" style={styles.rowLabel}>
          {label}
        </Text>

        <Text variant="titleMedium">{value}</Text>
      </View>
    </View>
  );
}

interface AssignmentCardProps {
  assignment: AssignmentDraft;
}

/**
 * Tarjeta que se comparte como imagen con la persona asignada,
 * con el formato de la hoja de asignación de la reunión.
 */
export function AssignmentCard({
  assignment,
}: AssignmentCardProps): React.JSX.Element {
  const {congregation} = useSettings().settings;

  const rows: Omit<InfoRowProps, 'isLast'>[] = [
    {icon: 'account-outline', label: 'PRINCIPAL', value: assignment.name},
    ...(assignment.helper
      ? [
          {
            icon: 'account-outline' as IconName,
            label: 'AYUDANTE',
            value: assignment.helper,
          },
        ]
      : []),
    {icon: 'calendar-outline', label: 'FECHA', value: formatLongDate(assignment.date)},
    {icon: 'message-outline', label: 'INTERVENCIÓN', value: assignment.intervention},
    // Con una sola sala no hace falta indicarla.
    ...(congregation.hasAuxiliaryRoom || assignment.room === 'Auxiliar'
      ? [{icon: 'door-open' as IconName, label: 'SALA', value: assignment.room}]
      : []),
  ];

  return (
    <Card mode="contained" style={styles.card}>
      <Card.Content>
        <Text style={styles.title}>
          ASIGNACIÓN PARA LA REUNIÓN VIDA Y MINISTERIO CRISTIANOS
        </Text>

        {rows.map((row, index) => (
          <InfoRow
            key={row.label}
            {...row}
            isLast={index === rows.length - 1}
          />
        ))}

        <View style={styles.note}>
          <MaterialDesignIcons
            name="information-outline"
            size={18}
            color="#7A7A9D"
          />
          <Text variant="bodySmall" style={styles.noteText}>
            Encontrará la información de su intervención en la Guía de
            actividades para la reunión Vida y Ministerio Cristianos.
          </Text>
        </View>
      </Card.Content>

      {/* Franja decorativa inferior con el borde superior curvo. */}
      <View style={styles.bottomBand}>
        <View style={styles.bottomWave} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    paddingTop: 12,
    backgroundColor: '#FFF',
    width: '100%',
    // Recorta la franja inferior con las esquinas redondeadas de la tarjeta.
    overflow: 'hidden',
  },

  bottomBand: {
    height: 26,
    marginTop: 12,
    overflow: 'hidden',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },

  bottomWave: {
    position: 'absolute',
    top: 8,
    left: '-25%',
    width: '150%',
    height: 120,
    borderRadius: 999,
    backgroundColor: '#EDF1FD',
  },

  title: {
    marginTop: 8,
    fontSize: 20,
    lineHeight: 27,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 8,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
  },

  rowDivider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#D6DDEF',
  },

  note: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginTop: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#F5F7FC',
  },

  noteText: {
    flex: 1,
    color: '#7A7A9D',
    lineHeight: 18,
  },

  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#EDF1FD',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },

  rowContent: {
    flex: 1,
  },

  // Mismo estilo que las etiquetas de la invitación de discursos.
  rowLabel: {
    color: '#7A7A9D',
    marginBottom: 4,
    fontWeight: '600',
  },


});
