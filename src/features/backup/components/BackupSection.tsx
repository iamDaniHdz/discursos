import React, {useCallback, useEffect, useMemo, useState} from 'react';

import {Pressable, View} from 'react-native';

import {ActivityIndicator, Card, Divider, Icon, Text} from 'react-native-paper';

import moment from 'moment';
import 'moment/locale/es';

import {useFeedback} from '../../../shared/feedback/FeedbackContext';
import {useInvitations} from '../../invitations/context/InvitationsContext';
import {useAssignments} from '../../assignments/context/AssignmentsContext';
import {useDirectory} from '../../directory/context/DirectoryContext';
import {
  exportBackup,
  getLastBackupDate,
  pickBackupFile,
} from '../services/backup.service';
import {plural, useBackupImport} from '../hooks/useBackupImport';
import {makeStyles, useAppTheme} from '../../../theme';

interface ActionRowProps {
  icon: string;
  title: string;
  description: string;
  loading: boolean;
  disabled: boolean;
  onPress: () => void;
}

function ActionRow({
  icon,
  title,
  description,
  loading,
  disabled,
  onPress,
}: ActionRowProps): React.JSX.Element {
  const {colors} = useAppTheme();
  const styles = useStyles();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{disabled, busy: loading}}
      style={({pressed}) => [styles.row, pressed && styles.pressed]}>
      <View style={styles.iconContainer}>
        <Icon source={icon} size={22} color={colors.primary} />
      </View>

      <View style={styles.rowContent}>
        <Text variant="titleSmall" style={styles.rowTitle}>
          {title}
        </Text>
        <Text variant="bodySmall" style={styles.rowDescription}>
          {description}
        </Text>
      </View>

      {loading ? (
        <ActivityIndicator size={20} color={colors.primary} />
      ) : (
        <Icon source="chevron-right" size={22} color={colors.onSurfaceVariant} />
      )}
    </Pressable>
  );
}

/**
 * Exporta e importa un archivo con todas las invitaciones y
 * asignaciones, para no perderlas al cambiar de teléfono.
 */
export function BackupSection(): React.JSX.Element {
  const {colors} = useAppTheme();
  const styles = useStyles();
  const {invitations} = useInvitations();
  const {assignments} = useAssignments();
  const {changes: directoryChanges} = useDirectory();
  const {showMessage} = useFeedback();
  const {requestImport, reportReadError, dialog} = useBackupImport();

  const [lastBackup, setLastBackup] = useState<Date | null>(null);
  const [busy, setBusy] = useState<'export' | 'import' | null>(null);

  useEffect(() => {
    getLastBackupDate()
      .then(setLastBackup)
      .catch(() => setLastBackup(null));
  }, []);

  const directory = useMemo(
    () => ({
      speakers: directoryChanges.speakers,
      groups: directoryChanges.groups,
    }),
    [directoryChanges.speakers, directoryChanges.groups],
  );

  const totalItems =
    invitations.length +
    assignments.length +
    directory.speakers.length +
    directory.groups.length;

  const handleExport = useCallback(async () => {
    if (totalItems === 0) {
      showMessage('No hay datos para respaldar todavía');
      return;
    }

    setBusy('export');

    try {
      const shared = await exportBackup({invitations, assignments, directory});

      if (shared) {
        setLastBackup(new Date());
        showMessage('Respaldo exportado');
      }
    } catch (error) {
      console.error('Error exporting backup:', error);
      showMessage('No se pudo exportar el respaldo');
    } finally {
      setBusy(null);
    }
  }, [assignments, directory, invitations, showMessage, totalItems]);

  const handleImport = useCallback(async () => {
    setBusy('import');

    try {
      const data = await pickBackupFile();

      if (data) {
        requestImport(data);
      }
    } catch (error) {
      reportReadError(error);
    } finally {
      setBusy(null);
    }
  }, [reportReadError, requestImport]);

  const lastBackupText = lastBackup
    ? `Último respaldo: ${moment(lastBackup)
        .locale('es')
        .format('D [de] MMMM [de] YYYY')}`
    : 'Aún no has exportado un respaldo.';

  return (
    <>
      <Card mode="contained" style={styles.card}>
        <Card.Content>
          <ActionRow
            icon="cloud-upload-outline"
            title="Exportar respaldo"
            description="Guarda tus invitaciones y asignaciones en un archivo para Drive, WhatsApp o correo."
            loading={busy === 'export'}
            disabled={busy !== null}
            onPress={handleExport}
          />

          <Divider style={styles.divider} />

          <ActionRow
            icon="cloud-download-outline"
            title="Importar respaldo"
            description="Recupera tus datos desde un archivo de respaldo."
            loading={busy === 'import'}
            disabled={busy !== null}
            onPress={handleImport}
          />
        </Card.Content>
      </Card>

      <View style={styles.status}>
        <Icon source="shield-check-outline" size={16} color={colors.onSurfaceVariant} />
        <Text variant="bodySmall" style={styles.statusText}>
          {lastBackupText} Tienes{' '}
          {plural(invitations.length, 'invitación', 'invitaciones')} y{' '}
          {plural(assignments.length, 'asignación', 'asignaciones')}.
        </Text>
      </View>

      {dialog}
    </>
  );
}

const useStyles = makeStyles(colors => ({
  card: {
    borderRadius: 16,
    backgroundColor: colors.surface,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },

  pressed: {
    opacity: 0.6,
  },

  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },

  rowContent: {
    flex: 1,
  },

  rowTitle: {
    fontWeight: '700',
  },

  rowDescription: {
    marginTop: 2,
    color: colors.onSurfaceVariant,
    lineHeight: 18,
  },

  divider: {
    marginVertical: 16,
  },

  status: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    marginTop: 10,
    paddingHorizontal: 4,
  },

  statusText: {
    flex: 1,
    color: colors.onSurfaceVariant,
    lineHeight: 18,
  },
}));
