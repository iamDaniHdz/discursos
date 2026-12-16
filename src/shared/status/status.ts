import type {AppColors} from '../../theme';

/**
 * Avance de una invitación o asignación: por enviar, enviada,
 * confirmada o cancelada.
 */
export type ShareStatus = 'pending' | 'sent' | 'confirmed' | 'cancelled';

export const SHARE_STATUSES: ShareStatus[] = [
  'pending',
  'sent',
  'confirmed',
  'cancelled',
];

/** Las invitaciones y asignaciones de versiones anteriores no tienen estado. */
export function getStatus(item: {status?: unknown}): ShareStatus {
  return SHARE_STATUSES.includes(item.status as ShareStatus)
    ? (item.status as ShareStatus)
    : 'pending';
}

interface StatusInfo {
  /** "Pendiente", "Enviada", "Confirmada". */
  label: string;
  /** "Marcar como enviada". */
  action: string;
  icon: string;
}

/*
 * Las etiquetas van en femenino (invitación, asignación).
 */
export const STATUS_INFO: Record<ShareStatus, StatusInfo> = {
  pending: {
    label: 'Pendiente',
    action: 'Marcar como pendiente',
    icon: 'clock-outline',
  },
  sent: {
    label: 'Enviada',
    action: 'Marcar como enviada',
    icon: 'send-check-outline',
  },
  confirmed: {
    label: 'Confirmada',
    action: 'Marcar como confirmada',
    icon: 'check-circle-outline',
  },
  cancelled: {
    label: 'Cancelada',
    action: 'Marcar como cancelada',
    icon: 'close-circle-outline',
  },
};

export function getStatusColors(
  status: ShareStatus,
  colors: AppColors,
): {color: string; background: string} {
  switch (status) {
    case 'confirmed':
      return {color: colors.success, background: colors.successContainer};
    case 'cancelled':
      return {color: colors.error, background: colors.errorContainer};
    case 'sent':
      return {color: colors.accent, background: colors.accentContainer};
    default:
      return {color: colors.warning, background: colors.warningContainer};
  }
}
