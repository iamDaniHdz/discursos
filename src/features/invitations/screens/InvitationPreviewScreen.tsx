import React, {useRef} from 'react';
import ViewShot from 'react-native-view-shot';
import {ScrollView, StyleSheet, View} from 'react-native';

import {Button, Text} from 'react-native-paper';

import Share from 'react-native-share';

import {InvitationCard} from '../components/InvitationCard';
import {useInvitations} from '../context/InvitationsContext';

import type {InvitationPreviewScreenProps} from '../../../navigation/navigation.types';

export function InvitationPreviewScreen({
  navigation,
  route,
}: InvitationPreviewScreenProps): React.JSX.Element {
  const {invitationId} = route.params;
  const {getInvitation} = useInvitations();
  const invitation = getInvitation(invitationId);

  const viewShotRef = useRef<ViewShot>(null);

  const handleShare = async (): Promise<void> => {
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
        message: `Buen día hno. *${invitation.speakerName}*, le comparto su asignación de Discurso Público para discursar en la Congregación *${invitation.hostCongregation}*. Saludos cordiales.`,
      });
    } catch (error) {
      console.error('Error sharing image:', error);
    }
  };

  const handleEdit = (): void => {
    navigation.navigate('InvitationForm', {invitationId});
  };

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

      <View style={styles.footer}>
        <Button
          mode="outlined"
          icon="pencil-outline"
          style={[styles.footerButton, styles.outlinedButton]}
          contentStyle={styles.footerButtonContent}
          onPress={handleEdit}>
          Editar
        </Button>

        <Button
          mode="contained"
          icon="share-variant-outline"
          style={styles.footerButton}
          contentStyle={styles.footerButtonContent}
          onPress={handleShare}>
          Compartir
        </Button>
      </View>
    </View>
  );
}

const CONTENT_MARGIN = 28;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FC',
  },

  notFound: {
    justifyContent: 'center',
    alignItems: 'center',
  },

  content: {
    padding: 0,
  },

  capture: {
    backgroundColor: '#F9F9FF',
    padding: CONTENT_MARGIN,
  },

  footer: {
    flexDirection: 'row',
    gap: 12,
    // Mismo margen lateral que la tarjeta para que queden alineados.
    paddingHorizontal: CONTENT_MARGIN,
    paddingTop: 8,
    paddingBottom: 16,
  },

  footerButton: {
    flex: 1,
    borderRadius: 12,
  },

  outlinedButton: {
    borderColor: '#345995',
  },

  footerButtonContent: {
    minHeight: 48,
  },
});
