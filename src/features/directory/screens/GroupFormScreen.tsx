import React, {useState} from 'react';

import {ScrollView, View} from 'react-native';

import {Button, HelperText} from 'react-native-paper';

import {FormSection} from '../../invitations/components/FormSection';
import {InvitationTextInput} from '../../invitations/components/InvitationTextInput';
import {ConfirmDialog} from '../../../shared/components/ConfirmDialog';
import {useFeedback} from '../../../shared/feedback/FeedbackContext';
import {useUnsavedChangesGuard} from '../../../shared/hooks/useUnsavedChangesGuard';
import {useDirectory} from '../context/DirectoryContext';
import {
  MeetingScheduleFields,
  toWeekDay,
  type MeetingScheduleValue,
} from '../components/MeetingScheduleFields';
import {toLongTime, toShortTime} from '../utils/directory.utils';
import {makeStyles, useAppTheme} from '../../../theme';

import type {GroupFormScreenProps} from '../../../navigation/navigation.types';

interface GroupForm {
  name: string;
  address: string;
  phone: string;
  meetings: MeetingScheduleValue;
}

const EMPTY_GROUP: GroupForm = {
  name: '',
  address: '',
  phone: '',
  meetings: {
    midweek: {day: null, time: ''},
    weekend: {day: null, time: ''},
  },
};

export function GroupFormScreen({
  navigation,
  route,
}: GroupFormScreenProps): React.JSX.Element {
  const styles = useStyles();
  const {colors} = useAppTheme();
  const {getGroup, saveGroup, deleteGroup} = useDirectory();
  const {showMessage} = useFeedback();

  const groupId = route.params?.groupId;

  const [initialForm] = useState<GroupForm>(() => {
    const existing = groupId ? getGroup(groupId) : undefined;

    return existing
      ? {
          name: existing.name,
          address: existing.address.replace(/\r\n/g, '\n').trim(),
          phone: existing.phone.trim(),
          meetings: {
            midweek: {
              day: toWeekDay(existing.mm_dow),
              time: toShortTime(existing.mm_time),
            },
            weekend: {
              day: toWeekDay(existing.wm_dow),
              time: toShortTime(existing.wm_time),
            },
          },
        }
      : EMPTY_GROUP;
  });

  const [form, setForm] = useState<GroupForm>(initialForm);
  const [showErrors, setShowErrors] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const hasChanges = JSON.stringify(form) !== JSON.stringify(initialForm);
  const unsavedGuard = useUnsavedChangesGuard(hasChanges);

  const nameError =
    showErrors && !form.name.trim()
      ? 'Escribe el nombre de la congregación.'
      : '';

  const updateField = <K extends keyof GroupForm>(
    field: K,
    value: GroupForm[K],
  ): void => {
    setForm(previous => ({...previous, [field]: value}));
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
      const {midweek, weekend} = form.meetings;

      await saveGroup(
        {
          name: form.name.trim(),
          address: form.address.trim(),
          phone: form.phone.trim(),
          mm_dow: midweek.day ?? 0,
          mm_time: toLongTime(midweek.time),
          wm_dow: weekend.day ?? 0,
          wm_time: toLongTime(weekend.time),
        },
        groupId,
      );

      showMessage(groupId ? 'Congregación actualizada' : 'Congregación agregada');
      unsavedGuard.allowLeave();
      navigation.goBack();
    } catch (error) {
      console.error('Error saving congregation:', error);
      showMessage('No se pudo guardar. Intenta de nuevo.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (): Promise<void> => {
    setConfirmDelete(false);

    if (!groupId) {
      return;
    }

    try {
      await deleteGroup(groupId);
      showMessage('Congregación eliminada');
      unsavedGuard.allowLeave();
      navigation.goBack();
    } catch (error) {
      console.error('Error deleting congregation:', error);
      showMessage('No se pudo eliminar. Intenta de nuevo.');
    }
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <FormSection title="Congregación">
          <View>
            <InvitationTextInput
              externalLabel="Nombre"
              placeholder="Ej. Floresta-Mérida, Yuc."
              value={form.name}
              onChangeText={value => updateField('name', value)}
              leftIcon="account-group-outline"
            />
            {nameError ? (
              <HelperText type="error" visible>
                {nameError}
              </HelperText>
            ) : null}
          </View>

          <InvitationTextInput
            externalLabel="Dirección del Salón del Reino"
            placeholder="Calle, número, colonia…"
            value={form.address}
            onChangeText={value => updateField('address', value)}
            leftIcon="map-marker-outline"
            multiline
            numberOfLines={3}
          />

          <InvitationTextInput
            externalLabel="Teléfono"
            placeholder="999 999 9999"
            value={form.phone}
            onChangeText={value => updateField('phone', value)}
            keyboardType="phone-pad"
            leftIcon="phone-outline"
          />
        </FormSection>

        <FormSection title="Reuniones">
          <MeetingScheduleFields
            value={form.meetings}
            onChange={value => updateField('meetings', value)}
          />
        </FormSection>

        <Button
          mode="contained"
          icon="content-save-outline"
          style={styles.button}
          contentStyle={styles.buttonContent}
          loading={isSaving}
          disabled={isSaving || (Boolean(groupId) && !hasChanges)}
          onPress={handleSave}>
          Guardar
        </Button>

        {groupId ? (
          <Button
            mode="outlined"
            icon="delete-outline"
            textColor={colors.error}
            style={[styles.button, styles.deleteButton]}
            contentStyle={styles.buttonContent}
            onPress={() => setConfirmDelete(true)}>
            Eliminar congregación
          </Button>
        ) : null}
      </ScrollView>

      <ConfirmDialog
        visible={confirmDelete}
        destructive
        icon="home-remove-outline"
        title="¿Eliminar congregación?"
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
