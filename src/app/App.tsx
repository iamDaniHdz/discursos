import React, {useCallback, useEffect, useState} from 'react';

import {StatusBar} from 'react-native';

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
import {DirectoryProvider} from '../features/directory/context/DirectoryContext';
import {IncomingBackupHandler} from '../features/backup/components/IncomingBackupHandler';
import {darkTheme, lightTheme} from '../theme';
import {applyNativeColorScheme} from '../theme/colorScheme';
import {SplashScreen} from './components/SplashScreen';

/** Aplica el tema elegido en Ajustes (claro u oscuro) a toda la app. */
function ThemedApp(): React.JSX.Element | null {
  const {settings, isLoading} = useSettings();
  const isDark = settings.appearance.darkMode;
  const theme = isDark ? darkTheme : lightTheme;

  const [showSplash, setShowSplash] = useState(true);
  const hideSplash = useCallback(() => setShowSplash(false), []);

  /*
   * También fija el modo de Android para la app, así los diálogos
   * nativos (calendario, reloj) y la pantalla de inicio usan el mismo
   * modo que la app y no el del teléfono.
   */
  useEffect(() => {
    if (!isLoading) {
      applyNativeColorScheme(isDark);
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

      <DirectoryProvider>
        <InvitationsProvider>
          <AssignmentsProvider>
            <FeedbackProvider>
              <AppNavigator />
              <IncomingBackupHandler />
            </FeedbackProvider>
          </AssignmentsProvider>
        </InvitationsProvider>
      </DirectoryProvider>

      {/* La app ya carga detrás mientras se muestra. */}
      {showSplash ? <SplashScreen onFinish={hideSplash} /> : null}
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
