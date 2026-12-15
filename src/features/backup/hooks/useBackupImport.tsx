import React, {useCallback, useState} from 'react';

import {ConfirmDialog} from '../../../shared/components/ConfirmDialog';
import {useFeedback} from '../../../shared/feedback/FeedbackContext';
import {useInvitations} from '../../invitations/context/InvitationsContext';
import {useAssignments} from '../../assignments/context/AssignmentsContext';
import {InvalidBackupError, type BackupData} from '../utils/backup.utils';

export function plural(
  count: number,
  singular: string,
  pluralForm: string,
): string {
  return `${count} ${count === 1 ? singular : pluralForm}`;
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
  const {showMessage} = useFeedback();

  const [pendingImport, setPendingImport] = useState<BackupData | null>(null);

  const requestImport = useCallback(
    (data: BackupData) => {
      if (data.invitations.length === 0 && data.assignments.length === 0) {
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

      const added = invitationsResult.added + assignmentsResult.added;
      const updated = invitationsResult.updated + assignmentsResult.updated;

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
      message={
        pendingImport
          ? `El archivo tiene ${plural(
              pendingImport.invitations.length,
              'invitación',
              'invitaciones',
            )} y ${plural(
              pendingImport.assignments.length,
              'asignación',
              'asignaciones',
            )}. Se agregarán las que no tengas y se actualizarán las que hayan cambiado. No se borrará nada.`
          : ''
      }
      confirmLabel="Importar"
      confirmIcon="database-import-outline"
      onConfirm={confirmImport}
      onDismiss={() => setPendingImport(null)}
    />
  );

  return {requestImport, reportReadError, dialog};
}
