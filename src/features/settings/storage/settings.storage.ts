import AsyncStorage from '@react-native-async-storage/async-storage';

import {DEFAULT_SETTINGS} from '../constants/settings.constants';
import type {AppSettings} from '../models/settings.types';

const STORAGE_KEY = '@discursos/settings/v1';

/**
 * Combina lo guardado con los valores por defecto, para que los
 * ajustes agregados en versiones nuevas siempre tengan un valor.
 */
function withDefaults(stored: Partial<AppSettings> | null): AppSettings {
  return {
    congregation: {
      ...DEFAULT_SETTINGS.congregation,
      ...(stored?.congregation ?? {}),
    },
    messages: {
      ...DEFAULT_SETTINGS.messages,
      ...(stored?.messages ?? {}),
    },
    appearance: {
      ...DEFAULT_SETTINGS.appearance,
      ...(stored?.appearance ?? {}),
    },
  };
}

export async function loadSettings(): Promise<AppSettings> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);

    if (!raw) {
      return DEFAULT_SETTINGS;
    }

    const parsed: unknown = JSON.parse(raw);

    return withDefaults(
      parsed && typeof parsed === 'object'
        ? (parsed as Partial<AppSettings>)
        : null,
    );
  } catch (error) {
    console.error('Error loading settings:', error);

    return DEFAULT_SETTINGS;
  }
}

export async function persistSettings(settings: AppSettings): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
}
