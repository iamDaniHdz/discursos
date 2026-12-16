import React, {useCallback, useState} from 'react';

import {ConfirmDialog} from '../../../shared/components/ConfirmDialog';
import {useFeedback} from '../../../shared/feedback/FeedbackContext';
import {useInvitations} from '../../invitations/context/InvitationsContext';
import {useAssignments} from '../../assignments/context/AssignmentsContext';
import {useDirectory} from '../../directory/context/DirectoryContext';
import {
  countBackupItems,
  InvalidBackupError,
  type BackupData,
} from '../utils/backup.utils';

export function plural(
  count: number,
  singular: string,
  pluralForm: string,
): string {
  return `${count} ${count === 1 ? singular : pluralForm}`;
}

/** "El archivo tiene 3 invitaciones, 5 asignaciones y 2 oradores. …" */
function describeImport(data: BackupData): string {
  const speakers = data.directory?.speakers.length ?? 0;
  const groups = data.directory?.groups.length ?? 0;

  const parts = [
    plural(data.invitations.length, 'invitación', 'invitaciones'),
    plural(data.assignments.length, 'asignación', 'asignaciones'),
    speakers > 0 ? plural(speakers, 'orador', 'oradores') : null,
    groups > 0 ? plural(groups, 'congregación', 'congregaciones') : null,
  ].filter((part): part is string => part !== null);

  const list =
    parts.length > 1
      ? `${parts.slice(0, -1).join(', ')} y ${parts[parts.length - 1]}`
      : parts[0];

  return `El archivo tiene ${list}. Se agregará lo que no tengas y se actualizará lo que haya cambiado. No se borrará nada.`;
}

interface BackupImport {
  /** Muestra la confirmación para importar los datos leídos de un respaldo. */
  requestImport: (data: BackupData) => void;
  /** Muestra el mensaje adecuado si leer el respaldo falló. */
  reportReadError: (error: unknown) => void;
  /** Diálogo de confirmación para renderizar en la pantalla. */
  dialog: React.JSX.Element;
}

/**
 * Confirmación e importación de un respaldo. Se usa desde Ajustes y
 * cuando la app se abre con un archivo de respaldo desde otra app.
 */
export function useBackupImport(): BackupImport {
  const {mergeInvitations} = useInvitations();
  const {mergeAssignments} = useAssignments();
  const {mergeDirectory} = useDirectory();
  const {showMessage} = useFeedback();

  const [pendingImport, setPendingImport] = useState<BackupData | null>(null);

  const requestImport = useCallback(
    (data: BackupData) => {
      if (countBackupItems(data) === 0) {
        showMessage('El respaldo no tiene datos');
        return;
      }

      setPendingImport(data);
    },
    [showMessage],
  );

  const reportReadError = useCallback(
    (error: unknown) => {
      if (error instanceof InvalidBackupError) {
        showMessage(error.message);
      } else {
        console.error('Error reading backup:', error);
        showMessage('No se pudo leer el archivo');
      }
    },
    [showMessage],
  );

  const confirmImport = async (): Promise<void> => {
    const data = pendingImport;
    setPendingImport(null);

    if (!data) {
      return;
    }

    try {
      const invitationsResult = await mergeInvitations(data.invitations);
      const assignmentsResult = await mergeAssignments(data.assignments);
      const directoryResult = data.directory
        ? await mergeDirectory(data.directory)
        : {added: 0, updated: 0};

      const added =
        invitationsResult.added +
        assignmentsResult.added +
        directoryResult.added;
      const updated =
        invitationsResult.updated +
        assignmentsResult.updated +
        directoryResult.updated;

      if (added === 0 && updated === 0) {
        showMessage('Tus datos ya estaban al día');
        return;
      }

      const parts = [
        added > 0 ? plural(added, 'nuevo', 'nuevos') : null,
        updated > 0 ? plural(updated, 'actualizado', 'actualizados') : null,
      ].filter(Boolean);

      showMessage(`Respaldo importado: ${parts.join(', ')}`);
    } catch (error) {
      console.error('Error importing backup:', error);
      showMessage('No se pudo importar el respaldo');
    }
  };

  const dialog = (
    <ConfirmDialog
      visible={pendingImport !== null}
      icon="database-import-outline"
      title="¿Importar respaldo?"
      message={pendingImport ? describeImport(pendingImport) : ''}
      confirmLabel="Importar"
      confirmIcon="database-import-outline"
      onConfirm={confirmImport}
      onDismiss={() => setPendingImport(null)}
    />
  );

  return {requestImport, reportReadError, dialog};
}
