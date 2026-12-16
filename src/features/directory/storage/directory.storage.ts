import AsyncStorage from '@react-native-async-storage/async-storage';

import type {DirectoryChanges} from '../models/directory.types';

const STORAGE_KEY = '@discursos/directory/v1';

export const EMPTY_CHANGES: DirectoryChanges = {
  speakers: [],
  groups: [],
  deletedSpeakerIds: [],
  deletedGroupIds: [],
};

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

export async function loadDirectoryChanges(): Promise<DirectoryChanges> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);

    if (!raw) {
      return EMPTY_CHANGES;
    }

    const parsed = JSON.parse(raw) as Partial<DirectoryChanges> | null;

    return {
      speakers: asArray(parsed?.speakers),
      groups: asArray(parsed?.groups),
      deletedSpeakerIds: asArray(parsed?.deletedSpeakerIds),
      deletedGroupIds: asArray(parsed?.deletedGroupIds),
    };
  } catch (error) {
    console.error('Error loading directory:', error);

    return EMPTY_CHANGES;
  }
}

export async function persistDirectoryChanges(
  changes: DirectoryChanges,
): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(changes));
}
