import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import {DEFAULT_SETTINGS} from '../constants/settings.constants';
import {loadSettings, persistSettings} from '../storage/settings.storage';
import type {
  AppSettings,
  CongregationSettings,
  MessageSettings,
} from '../models/settings.types';

interface SettingsContextValue {
  settings: AppSettings;
  isLoading: boolean;
  updateCongregation: (congregation: CongregationSettings) => Promise<void>;
  updateMessages: (messages: MessageSettings) => Promise<void>;
  setDarkMode: (darkMode: boolean) => Promise<void>;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);

  // Último valor, para que dos guardados seguidos no se pisen.
  const settingsRef = useRef(settings);

  useEffect(() => {
    let active = true;

    loadSettings()
      .then(loaded => {
        if (active) {
          settingsRef.current = loaded;
          setSettings(loaded);
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const commit = useCallback(async (next: AppSettings) => {
    await persistSettings(next);
    settingsRef.current = next;
    setSettings(next);
  }, []);

  const updateCongregation = useCallback(
    (congregation: CongregationSettings) =>
      commit({...settingsRef.current, congregation}),
    [commit],
  );

  const updateMessages = useCallback(
    (messages: MessageSettings) => commit({...settingsRef.current, messages}),
    [commit],
  );

  const setDarkMode = useCallback(
    (darkMode: boolean) =>
      commit({
        ...settingsRef.current,
        appearance: {...settingsRef.current.appearance, darkMode},
      }),
    [commit],
  );

  const value = useMemo(
    () => ({
      settings,
      isLoading,
      updateCongregation,
      updateMessages,
      setDarkMode,
    }),
    [settings, isLoading, updateCongregation, updateMessages, setDarkMode],
  );

  return (
    <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
  );
}

export function useSettings(): SettingsContextValue {
  const context = useContext(SettingsContext);

  if (!context) {
    throw new Error('useSettings must be used inside SettingsProvider');
  }

  return context;
}
