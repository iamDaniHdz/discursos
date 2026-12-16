import React, { useCallback, useRef, useState } from 'react';
import ViewShot from 'react-native-view-shot';
import { ScrollView, View } from 'react-native';

import { FAB, Text, ThemeProvider } from 'react-native-paper';

import Share from 'react-native-share';

import { AssignmentCard } from '../components/AssignmentCard';
import { useAssignments } from '../context/AssignmentsContext';
import { useSettings } from '../../settings/context/SettingsContext';
import { buildAssignmentMessage } from '../../settings/utils/messages.utils';

import type { AssignmentPreviewScreenProps } from '../../../navigation/navigation.types';
import {makeStyles, useAppTheme, lightTheme} from '../../../theme';
import { useFeedback } from '../../../shared/feedback/FeedbackContext';
import { getStatus } from '../../../shared/status/status';
import { StatusSelector } from '../../../shared/status/StatusSelector';

/** A quién va dirigido el mensaje: la persona asignada o su ayudante. */
type ShareRecipient = 'main' | 'helper';

export function AssignmentPreviewScreen({
  navigation,
  route,
}: AssignmentPreviewScreenProps): React.JSX.Element {
  const {colors} = useAppTheme();
  const styles = useStyles();
  const { assignmentId } = route.params;
  const { getAssignment, setAssignmentStatus } = useAssignments();
  const { showMessage } = useFeedback();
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

        const result = await Share.open({
          url,
          type: 'image/png',
          failOnCancel: false,
          title: 'Asignación',
          message: buildAssignmentMessage(assignment, recipient, settings),
        });

        // Al compartirla, una asignación pendiente pasa a "Enviada".
        if (result?.success && getStatus(assignment) === 'pending') {
          await setAssignmentStatus(assignment.id, 'sent');
          showMessage('Asignación marcada como enviada');
        }
      } catch (error) {
        console.error('Error sharing image:', error);
      }
    },
    [assignment, setAssignmentStatus, settings, showMessage],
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
        <View style={styles.statusBar}>
          <StatusSelector
            status={getStatus(assignment)}
            onChange={status => setAssignmentStatus(assignment.id, status)}
          />
        </View>

        <ViewShot
          ref={viewShotRef}
          style={styles.capture}
          options={{
            format: 'png',
            quality: 1,
            result: 'tmpfile',
          }}
        >
          {/* La imagen que se comparte siempre va en modo claro. */}
          <ThemeProvider theme={lightTheme}>
            <AssignmentCard assignment={assignment} />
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
        onStateChange={({ open }) => setActionsOpen(open)}
        accessibilityLabel="Opciones de la asignación"
        actions={[
          {
            icon: 'pencil-outline',
            label: 'Editar',
            color: colors.primary,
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
                  color: colors.primary,
                  style: styles.action,
                  onPress: () => handleShare('main'),
                  accessibilityLabel: `Compartir con ${assignment.name}`,
                },
                {
                  icon: 'share-variant-outline',
                  label: 'Compartir ayudante',
                  color: colors.primary,
                  style: styles.action,
                  onPress: () => handleShare('helper'),
                  accessibilityLabel: `Compartir con ${assignment.helper}`,
                },
              ]
            : [
                {
                  icon: 'share-variant',
                  label: 'Compartir',
                  color: colors.primary,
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
