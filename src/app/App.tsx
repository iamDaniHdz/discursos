import React, {useEffect} from 'react';

import {Appearance, StatusBar} from 'react-native';

import {PaperProvider} from 'react-native-paper';
import {SafeAreaProvider} from 'react-native-safe-area-context';

import {AppNavigator} from '../navigation/AppNavigator';
import {InvitationsProvider} from '../features/invitations/context/InvitationsContext';
import {AssignmentsProvider} from '../features/assignments/context/AssignmentsContext';
import {FeedbackProvider} from '../shared/feedback/FeedbackContext';
import {
  SettingsProvider,
  useSettings,
} from '../features/settings/context/SettingsContext';
import {IncomingBackupHandler} from '../features/backup/components/IncomingBackupHandler';
import {darkTheme, lightTheme} from '../theme';

/** Aplica el tema elegido en Ajustes (claro u oscuro) a toda la app. */
function ThemedApp(): React.JSX.Element | null {
  const {settings, isLoading} = useSettings();
  const isDark = settings.appearance.darkMode;
  const theme = isDark ? darkTheme : lightTheme;

  /*
   * También fija el modo de Android para la app, así los diálogos
   * nativos (calendario, reloj) usan el mismo modo que la app y no
   * el del teléfono.
   */
  useEffect(() => {
    if (!isLoading) {
      Appearance.setColorScheme(isDark ? 'dark' : 'light');
    }
  }, [isDark, isLoading]);

  // Evita mostrar el tema claro un instante antes de cargar el elegido.
  if (isLoading) {
    return null;
  }

  return (
    <PaperProvider theme={theme}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={theme.colors.background}
      />

      <InvitationsProvider>
        <AssignmentsProvider>
          <FeedbackProvider>
            <AppNavigator />
            <IncomingBackupHandler />
          </FeedbackProvider>
        </AssignmentsProvider>
      </InvitationsProvider>
    </PaperProvider>
  );
}

export function App(): React.JSX.Element {
  return (
    <SafeAreaProvider>
      <SettingsProvider>
        <ThemedApp />
      </SettingsProvider>
    </SafeAreaProvider>
  );
}
