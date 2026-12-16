import React, {useCallback, useRef, useState} from 'react';
import ViewShot from 'react-native-view-shot';
import {ScrollView, View} from 'react-native';

import {FAB, Text, ThemeProvider} from 'react-native-paper';

import Share from 'react-native-share';

import {InvitationCard} from '../components/InvitationCard';
import {useInvitations} from '../context/InvitationsContext';
import {useSettings} from '../../settings/context/SettingsContext';
import {useDirectory} from '../../directory/context/DirectoryContext';
import {buildInvitationMessage} from '../../settings/utils/messages.utils';

import type {InvitationPreviewScreenProps} from '../../../navigation/navigation.types';
import {makeStyles, useAppTheme, lightTheme} from '../../../theme';
import {useFeedback} from '../../../shared/feedback/FeedbackContext';
import {getStatus} from '../../../shared/status/status';
import {StatusSelector} from '../../../shared/status/StatusSelector';

export function InvitationPreviewScreen({
  navigation,
  route,
}: InvitationPreviewScreenProps): React.JSX.Element {
  const {colors} = useAppTheme();
  const styles = useStyles();
  const {invitationId} = route.params;
  const {getInvitation, setInvitationStatus} = useInvitations();
  const {showMessage} = useFeedback();
  const invitation = getInvitation(invitationId);
  const {settings} = useSettings();
  const {groups} = useDirectory();

  const viewShotRef = useRef<React.ComponentRef<typeof ViewShot>>(null);
  const [actionsOpen, setActionsOpen] = useState(false);

  const handleShare = useCallback(async (): Promise<void> => {
    if (!invitation) {
      return;
    }

    try {
      const uri = await viewShotRef.current?.capture?.();

      if (!uri) {
        return;
      }

      const url = uri.startsWith('file://') ? uri : `file://${uri}`;

      const result = await Share.open({
        url,
        type: 'image/png',
        failOnCancel: false,
        title: 'Invitación de discurso público',
        message: buildInvitationMessage(invitation, settings, groups),
      });

      // Al compartirla, una invitación pendiente pasa a "Enviada".
      if (result?.success && getStatus(invitation) === 'pending') {
        await setInvitationStatus(invitation.id, 'sent');
        showMessage('Invitación marcada como enviada');
      }
    } catch (error) {
      console.error('Error sharing image:', error);
    }
  }, [groups, invitation, setInvitationStatus, settings, showMessage]);

  const handleEdit = useCallback((): void => {
    navigation.navigate('InvitationForm', {invitationId});
  }, [navigation, invitationId]);

  if (!invitation) {
    return (
      <View style={[styles.container, styles.notFound]}>
        <Text variant="bodyLarge">Esta invitación ya no existe.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.statusBar}>
          <StatusSelector
            status={getStatus(invitation)}
            onChange={status => setInvitationStatus(invitation.id, status)}
          />
        </View>

        <ViewShot
          ref={viewShotRef}
          style={styles.capture}
          options={{
            format: 'png',
            quality: 1,
            result: 'tmpfile',
          }}>
          {/* La imagen que se comparte siempre va en modo claro. */}
          <ThemeProvider theme={lightTheme}>
            <InvitationCard invitation={invitation} />
          </ThemeProvider>
        </ViewShot>
      </ScrollView>

      {/* Botón flotante que despliega Editar y Compartir. */}
      <FAB.Group
        open={actionsOpen}
        visible
        icon={actionsOpen ? 'close' : 'dots-vertical'}
        color={colors.onPrimary}
        fabStyle={styles.fab}
        backdropColor={colors.backdrop}
        onStateChange={({open}) => setActionsOpen(open)}
        accessibilityLabel="Opciones de la invitación"
        actions={[
          {
            icon: 'pencil-outline',
            label: 'Editar',
            color: colors.primary,
            style: styles.action,
            onPress: handleEdit,
            accessibilityLabel: 'Editar invitación',
          },
          {
            icon: 'share-variant',
            label: 'Compartir',
            color: colors.primary,
            style: styles.action,
            onPress: handleShare,
            accessibilityLabel: 'Compartir invitación',
          },
        ]}
      />
    </View>
  );
}

const CONTENT_MARGIN = 28;

const useStyles = makeStyles(colors => ({
  container: {
    flex: 1,
    // Mismo fondo que la imagen capturada para que no se note el borde.
    backgroundColor: colors.background,
  },

  notFound: {
    justifyContent: 'center',
    alignItems: 'center',
  },

  content: {
    padding: 0,
    // Espacio para que el botón flotante no tape el final de la tarjeta.
    paddingBottom: 88,
  },

  // Arriba de la tarjeta, alineado con sus márgenes.
  statusBar: {
    paddingHorizontal: CONTENT_MARGIN,
    paddingTop: 16,
  },

  capture: {
    backgroundColor: colors.background,
    padding: CONTENT_MARGIN,
  },

  fab: {
    backgroundColor: colors.primary,
  },

  action: {
    backgroundColor: colors.primarySofter,
  },
}));
