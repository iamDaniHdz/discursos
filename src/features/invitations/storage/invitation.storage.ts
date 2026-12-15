import AsyncStorage from '@react-native-async-storage/async-storage';

import type {SavedInvitation} from '../models/invitation.types';

/*
 * Todas las invitaciones se guardan como un solo arreglo JSON
 * en el almacenamiento local del dispositivo. Cada invitación
 * ocupa unos cientos de bytes, por lo que incluso miles de
 * registros representan muy poco espacio.
 */
const STORAGE_KEY = '@discursos/invitations/v1';

export async function loadInvitations(): Promise<SavedInvitation[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);

    if (!raw) {
      return [];
    }

    const parsed: unknown = JSON.parse(raw);

    return Array.isArray(parsed) ? (parsed as SavedInvitation[]) : [];
  } catch (error) {
    console.error('Error loading invitations:', error);

    return [];
  }
}

export async function persistInvitations(
  invitations: SavedInvitation[],
): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(invitations));
}

export function createInvitationId(): string {
  return `${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}
