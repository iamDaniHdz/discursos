import React, {useCallback, useEffect} from 'react';

import {Linking} from 'react-native';

import {useInvitations} from '../../invitations/context/InvitationsContext';
import {useAssignments} from '../../assignments/context/AssignmentsContext';
import {useBackupImport} from '../hooks/useBackupImport';
import {readBackupFromUri} from '../services/backup.service';

function isFileUri(url: string | null): url is string {
  return Boolean(url && /^(content|file):\/\//i.test(url));
}

/**
 * Recibe los archivos de respaldo abiertos desde otra app ("Abrir con…"
 * o "Compartir" en WhatsApp, Drive, etc.) y ofrece importarlos.
 */
export function IncomingBackupHandler(): React.JSX.Element {
  const {isLoading: invitationsLoading} = useInvitations();
  const {isLoading: assignmentsLoading} = useAssignments();
  const {requestImport, reportReadError, dialog} = useBackupImport();

  // Espera a que los datos guardados estén cargados para combinarlos bien.
  const isReady = !invitationsLoading && !assignmentsLoading;

  const handleUrl = useCallback(
    (url: string | null) => {
      if (!isFileUri(url)) {
        return;
      }

      readBackupFromUri(url).then(requestImport).catch(reportReadError);
    },
    [reportReadError, requestImport],
  );

  // La app se abrió con un archivo.
  useEffect(() => {
    if (!isReady) {
      return;
    }

    Linking.getInitialURL()
      .then(handleUrl)
      .catch(error => console.error('Error reading initial URL:', error));
  }, [handleUrl, isReady]);

  // La app ya estaba abierta y recibió un archivo.
  useEffect(() => {
    if (!isReady) {
      return;
    }

    const subscription = Linking.addEventListener('url', ({url}) =>
      handleUrl(url),
    );

    return () => subscription.remove();
  }, [handleUrl, isReady]);

  return dialog;
}
