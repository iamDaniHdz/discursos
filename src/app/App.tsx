import React from 'react';

import {StatusBar} from 'react-native';

import {PaperProvider} from 'react-native-paper';
import {SafeAreaProvider} from 'react-native-safe-area-context';

import {AppNavigator} from '../navigation/AppNavigator';
import {InvitationsProvider} from '../features/invitations/context/InvitationsContext';
import {AssignmentsProvider} from '../features/assignments/context/AssignmentsContext';
import {FeedbackProvider} from '../shared/feedback/FeedbackContext';
import {SettingsProvider} from '../features/settings/context/SettingsContext';
import {IncomingBackupHandler} from '../features/backup/components/IncomingBackupHandler';
import {appTheme} from '../theme';

export function App(): React.JSX.Element {
  return (
    <SafeAreaProvider>
      <PaperProvider theme={appTheme}>
        <StatusBar
          barStyle="dark-content"
          backgroundColor={appTheme.colors.background}
        />

        <SettingsProvider>
          <InvitationsProvider>
            <AssignmentsProvider>
              <FeedbackProvider>
                <AppNavigator />
                <IncomingBackupHandler />
              </FeedbackProvider>
            </AssignmentsProvider>
          </InvitationsProvider>
        </SettingsProvider>
      </PaperProvider>
    </SafeAreaProvider>
  );
}
``