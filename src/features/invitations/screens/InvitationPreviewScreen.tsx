import React, {useCallback, useRef, useState} from 'react';
import ViewShot from 'react-native-view-shot';
import {ScrollView, StyleSheet, View} from 'react-native';

import {FAB, Text} from 'react-native-paper';

import Share from 'react-native-share';

import {InvitationCard} from '../components/InvitationCard';
import {useInvitations} from '../context/InvitationsContext';
import {useSettings} from '../../settings/context/SettingsContext';
import {buildInvitationMessage} from '../../settings/utils/messages.utils';

import type {InvitationPreviewScreenProps} from '../../../navigation/navigation.types';

const PRIMARY_COLOR = '#345995';
const ACTION_BACKGROUND = '#EDF1FD';

export function InvitationPreviewScreen({
  navigation,
  route,
}: InvitationPreviewScreenProps): React.JSX.Element {
  const {invitationId} = route.params;
  const {getInvitation} = useInvitations();
  const invitation = getInvitation(invitationId);
  const {settings} = useSettings();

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

      await Share.open({
        url,
        type: 'image/png',
        failOnCancel: false,
        title: 'Invitación de discurso público',
        message: buildInvitationMessage(invitation, settings),
      });
    } catch (error) {
      console.error('Error sharing image:', error);
    }
  }, [invitation, settings]);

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
        <ViewShot
          ref={viewShotRef}
          style={styles.capture}
          options={{
            format: 'png',
            quality: 1,
            result: 'tmpfile',
          }}>
          <InvitationCard invitation={invitation} />
        </ViewShot>
      </ScrollView>

      {/* Botón flotante que despliega Editar y Compartir. */}
      <FAB.Group
        open={actionsOpen}
        visible
        icon={actionsOpen ? 'close' : 'dots-vertical'}
        color="#FFFFFF"
        fabStyle={styles.fab}
        backdropColor="rgba(249, 249, 255, 0.85)"
        onStateChange={({open}) => setActionsOpen(open)}
        accessibilityLabel="Opciones de la invitación"
        actions={[
          {
            icon: 'pencil-outline',
            label: 'Editar',
            color: PRIMARY_COLOR,
            style: styles.action,
            onPress: handleEdit,
            accessibilityLabel: 'Editar invitación',
          },
          {
            icon: 'share-variant',
            label: 'Compartir',
            color: PRIMARY_COLOR,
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // Mismo fondo que la imagen capturada para que no se note el borde.
    backgroundColor: '#F9F9FF',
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

  capture: {
    backgroundColor: '#F9F9FF',
    padding: CONTENT_MARGIN,
  },

  fab: {
    backgroundColor: PRIMARY_COLOR,
  },

  action: {
    backgroundColor: ACTION_BACKGROUND,
  },
});
