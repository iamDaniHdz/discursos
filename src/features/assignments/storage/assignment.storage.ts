import AsyncStorage from '@react-native-async-storage/async-storage';

import type {SavedAssignment} from '../models/assignment.types';

/*
 * Igual que las invitaciones: todas las asignaciones se guardan
 * como un solo arreglo JSON en el almacenamiento local, con su
 * propia clave para no mezclarse.
 */
const STORAGE_KEY = '@discursos/assignments/v1';

export async function loadAssignments(): Promise<SavedAssignment[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);

    if (!raw) {
      return [];
    }

    const parsed: unknown = JSON.parse(raw);

    return Array.isArray(parsed) ? (parsed as SavedAssignment[]) : [];
  } catch (error) {
    console.error('Error loading assignments:', error);

    return [];
  }
}

export async function persistAssignments(
  assignments: SavedAssignment[],
): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(assignments));
}

export function createAssignmentId(): string {
  return `${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}
