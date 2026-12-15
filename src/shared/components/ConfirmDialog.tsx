import React from 'react';

import {StyleSheet, View} from 'react-native';

import {Button, Dialog, Portal, Text, useTheme} from 'react-native-paper';

import MaterialDesignIcons from '@react-native-vector-icons/material-design-icons';

type IconName = React.ComponentProps<typeof MaterialDesignIcons>['name'];

interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  message: React.ReactNode;
  confirmLabel: string;
  onConfirm: () => void;
  onDismiss: () => void;
  cancelLabel?: string;
  icon?: IconName;
  /** Icono del botón de confirmar; en modo destructivo, por defecto un bote de basura. */
  confirmIcon?: IconName;
  /** Muestra el diálogo en rojo para acciones peligrosas (por ejemplo, eliminar). */
  destructive?: boolean;
}

/**
 * Diálogo de confirmación con el estilo de la app. Reemplaza al
 * Alert nativo para que se vea igual que el resto de la interfaz.
 */
export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel,
  onConfirm,
  onDismiss,
  cancelLabel = 'Cancelar',
  icon = 'alert-outline',
  destructive = false,
  confirmIcon,
}: ConfirmDialogProps): React.JSX.Element {
  const {colors} = useTheme();

  const accent = destructive ? colors.error : colors.primary;
  const accentContainer = destructive ? colors.errorContainer : '#DCE8FF';

  return (
    <Portal>
      <Dialog visible={visible} onDismiss={onDismiss} style={styles.dialog}>
        <View style={styles.iconWrapper}>
          <View
            style={[styles.iconCircle, {backgroundColor: accentContainer}]}>
            <MaterialDesignIcons name={icon} size={30} color={accent} />
          </View>
        </View>

        <Dialog.Title style={styles.title}>{title}</Dialog.Title>

        <Dialog.Content>
          <Text variant="bodyMedium" style={styles.message}>
            {message}
          </Text>
        </Dialog.Content>

        <Dialog.Actions style={styles.actions}>
          <Button
            mode="outlined"
            onPress={onDismiss}
            textColor="#1A1B20"
            style={[styles.button, styles.cancelButton]}
            contentStyle={styles.buttonContent}>
            {cancelLabel}
          </Button>

          <Button
            mode="contained"
            onPress={onConfirm}
            buttonColor={accent}
            textColor={destructive ? colors.onError : colors.onPrimary}
            icon={confirmIcon ?? (destructive ? 'delete-outline' : undefined)}
            style={styles.button}
            contentStyle={styles.buttonContent}>
            {confirmLabel}
          </Button>
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );
}

const styles = StyleSheet.create({
  dialog: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
  },

  iconWrapper: {
    alignItems: 'center',
    marginTop: 24,
  },

  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },

  title: {
    textAlign: 'center',
    fontWeight: '700',
    marginTop: 16,
  },

  message: {
    textAlign: 'center',
    color: '#5F6170',
    lineHeight: 21,
  },

  actions: {
    gap: 8,
    paddingHorizontal: 24,
    paddingBottom: 20,
  },

  button: {
    flex: 1,
    borderRadius: 12,
  },

  cancelButton: {
    borderColor: '#C9CCD6',
  },

  buttonContent: {
    minHeight: 44,
  },
});
