import React, { useCallback, useRef, useState } from 'react';
import ViewShot from 'react-native-view-shot';
import { ScrollView, StyleSheet, View } from 'react-native';

import { FAB, Text } from 'react-native-paper';

import Share from 'react-native-share';

import { AssignmentCard } from '../components/AssignmentCard';
import { useAssignments } from '../context/AssignmentsContext';
import { useSettings } from '../../settings/context/SettingsContext';
import { buildAssignmentMessage } from '../../settings/utils/messages.utils';

import type { AssignmentPreviewScreenProps } from '../../../navigation/navigation.types';

/** A quién va dirigido el mensaje: la persona asignada o su ayudante. */
type ShareRecipient = 'main' | 'helper';

const PRIMARY_COLOR = '#345995';
const ACTION_BACKGROUND = '#EDF1FD';

export function AssignmentPreviewScreen({
  navigation,
  route,
}: AssignmentPreviewScreenProps): React.JSX.Element {
  const { assignmentId } = route.params;
  const { getAssignment } = useAssignments();
  const assignment = getAssignment(assignmentId);
  const { settings } = useSettings();

  const viewShotRef = useRef<React.ComponentRef<typeof ViewShot>>(null);
  const [actionsOpen, setActionsOpen] = useState(false);

  const handleShare = useCallback(
    async (recipient: ShareRecipient): Promise<void> => {
      if (!assignment) {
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
          title: 'Asignación',
          message: buildAssignmentMessage(assignment, recipient, settings),
        });
      } catch (error) {
        console.error('Error sharing image:', error);
      }
    },
    [assignment, settings],
  );

  const handleEdit = useCallback((): void => {
    navigation.navigate('AssignmentForm', { assignmentId });
  }, [navigation, assignmentId]);

  if (!assignment) {
    return (
      <View style={[styles.container, styles.notFound]}>
        <Text variant="bodyLarge">Esta asignación ya no existe.</Text>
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
          }}
        >
          <AssignmentCard assignment={assignment} />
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
        onStateChange={({ open }) => setActionsOpen(open)}
        accessibilityLabel="Opciones de la asignación"
        actions={[
          {
            icon: 'pencil-outline',
            label: 'Editar',
            color: PRIMARY_COLOR,
            style: styles.action,
            onPress: handleEdit,
            accessibilityLabel: 'Editar asignación',
          },
          // Con ayudante hay un mensaje para cada persona; sin ayudante, solo uno.
          ...(assignment.helper
            ? [
                {
                  icon: 'share-variant',
                  label: 'Compartir principal',
                  color: PRIMARY_COLOR,
                  style: styles.action,
                  onPress: () => handleShare('main'),
                  accessibilityLabel: `Compartir con ${assignment.name}`,
                },
                {
                  icon: 'share-variant-outline',
                  label: 'Compartir ayudante',
                  color: PRIMARY_COLOR,
                  style: styles.action,
                  onPress: () => handleShare('helper'),
                  accessibilityLabel: `Compartir con ${assignment.helper}`,
                },
              ]
            : [
                {
                  icon: 'share-variant',
                  label: 'Compartir',
                  color: PRIMARY_COLOR,
                  style: styles.action,
                  onPress: () => handleShare('main'),
                  accessibilityLabel: 'Compartir asignación',
                },
              ]),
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
