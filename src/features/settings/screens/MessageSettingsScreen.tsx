import React, {useRef, useState} from 'react';

import {Pressable, ScrollView, View} from 'react-native';

import {
  Button,
  Icon,
  SegmentedButtons,
  Text,
  TextInput,
  useTheme,
} from 'react-native-paper';

import {InvitationTextInput} from '../../invitations/components/InvitationTextInput';
import {useFeedback} from '../../../shared/feedback/FeedbackContext';
import {useUnsavedChangesGuard} from '../../../shared/hooks/useUnsavedChangesGuard';
import {useSettings} from '../context/SettingsContext';
import {useDirectory} from '../../directory/context/DirectoryContext';
import {
  DEFAULT_MESSAGES,
  MESSAGE_VARIABLES,
} from '../constants/settings.constants';
import {composeMessage, getSampleValues} from '../utils/messages.utils';

import type {
  MessageSettings,
  MessageTemplateKey,
} from '../models/settings.types';
import type {MessageSettingsScreenProps} from '../../../navigation/navigation.types';
import {makeStyles, useAppTheme, useSegmentedButtonsTheme} from '../../../theme';

const TEMPLATE_OPTIONS: {value: MessageTemplateKey; label: string}[] = [
  {value: 'invitation', label: 'Invitación'},
  {value: 'assignment', label: 'Asignación'},
  {value: 'assignmentHelper', label: 'Ayudante'},
];

const TEMPLATE_DESCRIPTIONS: Record<MessageTemplateKey, string> = {
  invitation: 'Se envía con la imagen de la invitación de discurso.',
  assignment: 'Se envía al publicador con la imagen de su asignación.',
  assignmentHelper: 'Se envía al ayudante con la imagen de la asignación.',
};

/** Muestra el texto como en WhatsApp: lo que va entre *asteriscos* en negritas. */
function FormattedMessage({text}: {text: string}): React.JSX.Element {
  const styles = useStyles();
  const parts = text.split(/(\*[^*\n]+\*)/g);

  return (
    <Text variant="bodyMedium" style={styles.previewText}>
      {parts.map((part, index) =>
        /^\*[^*\n]+\*$/.test(part) ? (
          <Text key={index} style={styles.bold}>
            {part.slice(1, -1)}
          </Text>
        ) : (
          part
        ),
      )}
    </Text>
  );
}

export function MessageSettingsScreen({
  navigation,
}: MessageSettingsScreenProps): React.JSX.Element {
  const {colors} = useAppTheme();
  const segmentedTheme = useSegmentedButtonsTheme();
  const styles = useStyles();
  const theme = useTheme();
  const {settings, updateMessages} = useSettings();
  const {groups} = useDirectory();
  const {showMessage} = useFeedback();

  const [initialMessages] = useState<MessageSettings>(() => settings.messages);
  const [messages, setMessages] = useState<MessageSettings>(initialMessages);
  const [selected, setSelected] = useState<MessageTemplateKey>('invitation');
  const [isSaving, setIsSaving] = useState(false);

  // Posición del cursor, para insertar los datos donde se está escribiendo.
  const selectionRef = useRef<{start: number; end: number} | null>(null);

  const hasChanges =
    JSON.stringify(messages) !== JSON.stringify(initialMessages);
  const unsavedGuard = useUnsavedChangesGuard(hasChanges);

  const template = messages[selected];
  const isDefault = template.trim() === DEFAULT_MESSAGES[selected];

  const preview = composeMessage(
    messages,
    selected,
    getSampleValues(selected, settings, groups),
  );

  const updateTemplate = (value: string): void => {
    setMessages(previous => ({...previous, [selected]: value}));
  };

  const handleSelect = (value: string): void => {
    setSelected(value as MessageTemplateKey);
    selectionRef.current = null;
  };

  const insertVariable = (key: string): void => {
    const token = `{${key}}`;
    const {start, end} = selectionRef.current ?? {
      start: template.length,
      end: template.length,
    };

    updateTemplate(template.slice(0, start) + token + template.slice(end));

    const cursor = start + token.length;
    selectionRef.current = {start: cursor, end: cursor};
  };

  const handleRestore = (): void => {
    updateTemplate(DEFAULT_MESSAGES[selected]);
    selectionRef.current = null;
  };

  const handleSave = async (): Promise<void> => {
    if (isSaving) {
      return;
    }

    setIsSaving(true);

    try {
      await updateMessages({
        invitation: messages.invitation.trim(),
        assignment: messages.assignment.trim(),
        assignmentHelper: messages.assignmentHelper.trim(),
        signature: messages.signature.trim(),
      });

      showMessage('Mensajes guardados');
      unsavedGuard.allowLeave();
      navigation.goBack();
    } catch (error) {
      console.error('Error saving messages:', error);
      showMessage('No se pudo guardar. Intenta de nuevo.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <View style={[styles.screen, {backgroundColor: theme.colors.background}]}>
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <SegmentedButtons
          value={selected}
          onValueChange={handleSelect}
          buttons={TEMPLATE_OPTIONS}
          theme={segmentedTheme}
        />

        <Text variant="bodySmall" style={styles.description}>
          {TEMPLATE_DESCRIPTIONS[selected]}
        </Text>

        <TextInput
          mode="outlined"
          multiline
          value={template}
          onChangeText={updateTemplate}
          onSelectionChange={event => {
            selectionRef.current = event.nativeEvent.selection;
          }}
          placeholder="Escribe el mensaje"
          placeholderTextColor={colors.placeholder}
          outlineStyle={styles.inputOutline}
          style={styles.templateInput}
          contentStyle={styles.templateContent}
          theme={{
            colors: {primary: theme.colors.primary, outline: 'transparent'},
          }}
        />

        <View style={styles.variablesHeader}>
          <Text variant="labelLarge" style={styles.variablesTitle}>
            Toca para insertar un dato
          </Text>

          {!isDefault ? (
            <Button
              compact
              icon="restore"
              onPress={handleRestore}
              labelStyle={styles.restoreLabel}>
              Restaurar
            </Button>
          ) : null}
        </View>

        <View style={styles.variables}>
          {MESSAGE_VARIABLES[selected].map(variable => (
            <Pressable
              key={variable.key}
              onPress={() => insertVariable(variable.key)}
              accessibilityRole="button"
              accessibilityLabel={`Insertar ${variable.label}`}
              style={({pressed}) => [
                styles.variableChip,
                pressed && styles.pressed,
              ]}>
              <Icon source="plus" size={14} color={theme.colors.primary} />
              <Text
                variant="labelMedium"
                style={[styles.variableLabel, {color: theme.colors.primary}]}>
                {variable.label}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text variant="bodySmall" style={styles.tip}>
          Escribe *entre asteriscos* para poner texto en negritas en WhatsApp.
        </Text>

        <Text variant="titleMedium" style={styles.sectionTitle}>
          Vista previa
        </Text>

        <View style={styles.previewBubble}>
          <FormattedMessage text={preview} />
        </View>

        <Text variant="titleMedium" style={styles.sectionTitle}>
          Firma
        </Text>

        <InvitationTextInput
          placeholder="Ej. Superintendente de la reunión Vida y Ministerio"
          value={messages.signature}
          onChangeText={value =>
            setMessages(previous => ({...previous, signature: value}))
          }
          leftIcon="draw-pen"
          multiline
        />

        <Text variant="bodySmall" style={styles.tip}>
          Opcional. Se agrega al final de todos los mensajes.
        </Text>

        <Button
          mode="contained"
          icon="content-save-outline"
          style={styles.primaryButton}
          contentStyle={styles.primaryButtonContent}
          loading={isSaving}
          disabled={isSaving || !hasChanges}
          onPress={handleSave}>
          Guardar
        </Button>
      </ScrollView>

      {unsavedGuard.dialog}
    </View>
  );
}

const useStyles = makeStyles(colors => ({
  screen: {
    flex: 1,
  },

  container: {
    flexGrow: 1,
    padding: 16,
    paddingBottom: 40,
  },

  pressed: {
    opacity: 0.6,
  },

  description: {
    marginTop: 12,
    marginBottom: 12,
    color: colors.onSurfaceVariant,
  },

  inputOutline: {
    borderWidth: 1,
    borderRadius: 12,
    backgroundColor: colors.surface,
  },

  templateInput: {
    minHeight: 140,
  },

  templateContent: {
    paddingTop: 14,
    paddingBottom: 14,
    lineHeight: 22,
  },

  variablesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 40,
    marginTop: 12,
  },

  variablesTitle: {
    color: colors.onSurfaceVariant,
  },

  restoreLabel: {
    fontWeight: '600',
  },

  variables: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },

  variableChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: colors.primarySofter,
  },

  variableLabel: {
    fontWeight: '600',
  },

  tip: {
    marginTop: 10,
    color: colors.textLabel,
    lineHeight: 18,
  },

  sectionTitle: {
    marginTop: 24,
    marginBottom: 10,
    fontWeight: '600',
  },

  previewBubble: {
    padding: 14,
    borderRadius: 16,
    borderBottomLeftRadius: 4,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },

  previewText: {
    lineHeight: 21,
  },

  bold: {
    fontWeight: '700',
  },

  primaryButton: {
    marginTop: 28,
    borderRadius: 12,
  },

  primaryButtonContent: {
    minHeight: 48,
  },
}));
