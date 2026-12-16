import React, {useState} from 'react';

import {ScrollView, View} from 'react-native';

import {Button, HelperText} from 'react-native-paper';

import {FormSection} from '../../invitations/components/FormSection';
import {InvitationTextInput} from '../../invitations/components/InvitationTextInput';
import {SettingsSwitchRow} from '../../settings/components/SettingsSwitchRow';
import {ConfirmDialog} from '../../../shared/components/ConfirmDialog';
import {useFeedback} from '../../../shared/feedback/FeedbackContext';
import {useUnsavedChangesGuard} from '../../../shared/hooks/useUnsavedChangesGuard';
import {useDirectory} from '../context/DirectoryContext';
import {GroupSuggestions} from '../components/GroupSuggestions';
import {findGroups} from '../utils/directory.utils';
import {makeStyles, useAppTheme} from '../../../theme';

import type {DirectoryGroup, SpeakerDraft} from '../models/directory.types';
import type {SpeakerFormScreenProps} from '../../../navigation/navigation.types';

const EMPTY_SPEAKER: SpeakerDraft = {
  name: '',
  congregation: '',
  contact: '',
  active: true,
};

export function SpeakerFormScreen({
  navigation,
  route,
}: SpeakerFormScreenProps): React.JSX.Element {
  const styles = useStyles();
  const {colors} = useAppTheme();
  const {groups, getSpeaker, saveSpeaker, deleteSpeaker} = useDirectory();
  const {showMessage} = useFeedback();

  const speakerId = route.params?.speakerId;

  const [initialForm] = useState<SpeakerDraft>(() => {
    const existing = speakerId ? getSpeaker(speakerId) : undefined;

    return existing
      ? {
          name: existing.name,
          congregation: existing.congregation,
          contact: existing.contact,
          active: existing.active,
        }
      : EMPTY_SPEAKER;
  });

  const [form, setForm] = useState<SpeakerDraft>(initialForm);
  const [suggestions, setSuggestions] = useState<DirectoryGroup[]>([]);
  const [showErrors, setShowErrors] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const hasChanges = JSON.stringify(form) !== JSON.stringify(initialForm);
  const unsavedGuard = useUnsavedChangesGuard(hasChanges);

  const nameError =
    showErrors && !form.name.trim() ? 'Escribe el nombre del orador.' : '';

  const updateField = <K extends keyof SpeakerDraft>(
    field: K,
    value: SpeakerDraft[K],
  ): void => {
    setForm(previous => ({...previous, [field]: value}));
  };

  const handleCongregationChange = (value: string): void => {
    updateField('congregation', value);
    setSuggestions(findGroups(groups, value));
  };

  const handleCongregationSelect = (group: DirectoryGroup): void => {
    updateField('congregation', group.name);
    setSuggestions([]);
  };

  const handleSave = async (): Promise<void> => {
    if (isSaving) {
      return;
    }

    if (!form.name.trim()) {
      setShowErrors(true);
      return;
    }

    setIsSaving(true);

    try {
      await saveSpeaker(
        {
          ...form,
          name: form.name.trim(),
          congregation: form.congregation.trim(),
          contact: form.contact.trim(),
        },
        speakerId,
      );

      showMessage(speakerId ? 'Orador actualizado' : 'Orador agregado');
      unsavedGuard.allowLeave();
      navigation.goBack();
    } catch (error) {
      console.error('Error saving speaker:', error);
      showMessage('No se pudo guardar. Intenta de nuevo.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (): Promise<void> => {
    setConfirmDelete(false);

    if (!speakerId) {
      return;
    }

    try {
      await deleteSpeaker(speakerId);
      showMessage('Orador eliminado');
      unsavedGuard.allowLeave();
      navigation.goBack();
    } catch (error) {
      console.error('Error deleting speaker:', error);
      showMessage('No se pudo eliminar. Intenta de nuevo.');
    }
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <FormSection title="Orador">
          <View>
            <InvitationTextInput
              externalLabel="Nombre"
              placeholder="Nombre y apellido"
              value={form.name}
              onChangeText={value => updateField('name', value)}
              leftIcon="account-outline"
            />
            {nameError ? (
              <HelperText type="error" visible>
                {nameError}
              </HelperText>
            ) : null}
          </View>

          <View>
            <InvitationTextInput
              externalLabel="Congregación"
              placeholder="Busca o escribe la congregación"
              value={form.congregation}
              onChangeText={handleCongregationChange}
              leftIcon="account-group-outline"
            />
            <GroupSuggestions
              groups={suggestions}
              onSelect={handleCongregationSelect}
              style={styles.suggestions}
            />
          </View>

          <InvitationTextInput
            externalLabel="Contacto"
            placeholder="999 999 9999"
            value={form.contact}
            onChangeText={value => updateField('contact', value)}
            keyboardType="phone-pad"
            leftIcon="phone-outline"
          />

          <View style={styles.switchCard}>
            <SettingsSwitchRow
              icon="account-check-outline"
              title="Activo"
              description="Aparece en las sugerencias al crear invitaciones."
              value={form.active}
              onValueChange={value => updateField('active', value)}
            />
          </View>
        </FormSection>

        <Button
          mode="contained"
          icon="content-save-outline"
          style={styles.button}
          contentStyle={styles.buttonContent}
          loading={isSaving}
          disabled={isSaving || (Boolean(speakerId) && !hasChanges)}
          onPress={handleSave}>
          Guardar
        </Button>

        {speakerId ? (
          <Button
            mode="outlined"
            icon="delete-outline"
            textColor={colors.error}
            style={[styles.button, styles.deleteButton]}
            contentStyle={styles.buttonContent}
            onPress={() => setConfirmDelete(true)}>
            Eliminar orador
          </Button>
        ) : null}
      </ScrollView>

      <ConfirmDialog
        visible={confirmDelete}
        destructive
        icon="account-remove-outline"
        title="¿Eliminar orador?"
        message={`${initialForm.name} ya no aparecerá en el directorio ni en las sugerencias. Las invitaciones que ya tienes no cambian.`}
        confirmLabel="Eliminar"
        confirmIcon="delete-outline"
        onConfirm={handleDelete}
        onDismiss={() => setConfirmDelete(false)}
      />

      {unsavedGuard.dialog}
    </View>
  );
}

const useStyles = makeStyles(colors => ({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },

  container: {
    flexGrow: 1,
    padding: 16,
    paddingBottom: 40,
  },

  suggestions: {
    marginTop: 8,
  },

  switchCard: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
  },

  button: {
    borderRadius: 12,
  },

  buttonContent: {
    minHeight: 48,
  },

  deleteButton: {
    marginTop: 12,
    borderColor: colors.error,
  },
}));
