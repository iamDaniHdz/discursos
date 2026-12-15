import React, {useCallback, useEffect, useRef, useState} from 'react';

import {
  useNavigation,
  type NavigationAction,
} from '@react-navigation/native';

import {ConfirmDialog} from '../components/ConfirmDialog';

interface UnsavedChangesGuard {
  /** Diálogo para renderizar dentro de la pantalla. */
  dialog: React.JSX.Element;
  /**
   * Llamar justo antes de navegar después de guardar, para que
   * esa salida no se tome como "salir sin guardar".
   */
  allowLeave: () => void;
}

/**
 * Pregunta antes de salir de una pantalla con cambios sin guardar:
 * botón "atrás" de Android, flecha del encabezado o cambio de pantalla.
 */
export function useUnsavedChangesGuard(hasChanges: boolean): UnsavedChangesGuard {
  const navigation = useNavigation();
  const bypassRef = useRef(false);
  const [pendingAction, setPendingAction] = useState<NavigationAction | null>(
    null,
  );

  useEffect(
    () =>
      navigation.addListener('beforeRemove', event => {
        if (!hasChanges || bypassRef.current) {
          return;
        }

        event.preventDefault();
        setPendingAction(event.data.action);
      }),
    [navigation, hasChanges],
  );

  const allowLeave = useCallback(() => {
    bypassRef.current = true;
  }, []);

  const handleDiscard = (): void => {
    const action = pendingAction;
    setPendingAction(null);

    if (action) {
      bypassRef.current = true;
      navigation.dispatch(action);
    }
  };

  const dialog = (
    <ConfirmDialog
      visible={pendingAction !== null}
      destructive
      icon="file-document-alert-outline"
      title="¿Descartar cambios?"
      message="Tienes cambios sin guardar. Si sales ahora, se perderán."
      cancelLabel="Seguir editando"
      confirmLabel="Descartar"
      confirmIcon="close"
      onConfirm={handleDiscard}
      onDismiss={() => setPendingAction(null)}
    />
  );

  return {dialog, allowLeave};
}
