import React, {useState} from 'react';

import {ScrollView, StyleSheet, View} from 'react-native';

import DateTimePicker from '@react-native-community/datetimepicker';

import {Button, SegmentedButtons, Text, useTheme} from 'react-native-paper';

import {FilterSelect} from '../../invitations/components/FilterSelect';
import {FormSection} from '../../invitations/components/FormSection';
import {InvitationDateField} from '../../invitations/components/InvitationDateField';
import {InvitationTextInput} from '../../invitations/components/InvitationTextInput';
import {formatDisplayDate} from '../../invitations/utils/date.utils';

import {useAssignments} from '../context/AssignmentsContext';
import {useSettings} from '../../settings/context/SettingsContext';
import {getNextMeetingDate} from '../../settings/utils/meeting.utils';
import {useFeedback} from '../../../shared/feedback/FeedbackContext';
import {useUnsavedChangesGuard} from '../../../shared/hooks/useUnsavedChangesGuard';
import {
  ASSIGNMENT_ROOMS,
  composeIntervention,
  INITIAL_ASSIGNMENT,
  INTERVENTION_NUMBERS,
  INTERVENTION_TYPES,
  parseIntervention,
} from '../constants/assignment.constants';

import type {
  AssignmentDraft,
  AssignmentRoom,
} from '../models/assignment.types';
import type {AssignmentFormScreenProps} from '../../../navigation/navigation.types';

/** Mismos colores que los botones segmentados del formulario de invitación. */
const SEGMENTED_THEME = {
  colors: {
    outline: '#D6DDEF',
    secondaryContainer: '#DCE8FF',
    onSecondaryContainer: '#1D4ED8',
  },
};

function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export function AssignmentFormScreen({
  navigation,
  route,
}: AssignmentFormScreenProps): React.JSX.Element {
  const theme = useTheme();

  const {getAssignment, createAssignment, updateAssignment} =
    useAssignments();

  const {showMessage} = useFeedback();

  const {congregation} = useSettings().settings;

  const editingId = route.params?.assignmentId;
  const duplicateFromId = route.params?.duplicateFromId;

  /*
   * Datos con los que abre el formulario: vacío al crear, o los de
   * la asignación que se edita o se duplica. Sirve también para
   * saber si hay cambios sin guardar.
   */
  const [initialForm] = useState<AssignmentDraft>(() => {
    const sourceId = editingId ?? duplicateFromId;
    const existing = sourceId ? getAssignment(sourceId) : undefined;

    if (!existing) {
      return INITIAL_ASSIGNMENT;
    }

    return {
      name: existing.name,
      helper: existing.helper,
      date: existing.date,
      intervention: existing.intervention,
      room: existing.room,
    };
  });

  const [form, setForm] = useState<AssignmentDraft>(initialForm);

  /*
   * La intervención se elige en dos partes (número y tipo) y se
   * guarda unida, por ejemplo "3. Lectura de la Biblia".
   */
  const [interventionNumber, setInterventionNumber] = useState<
    string | null
  >(() => parseIntervention(form.intervention).number);

  const [interventionType, setInterventionType] = useState<string | null>(
    () => parseIntervention(form.intervention).type,
  );

  // Si una asignación vieja tiene un tipo que no está en la lista, se conserva.
  const interventionTypes =
    interventionType && !INTERVENTION_TYPES.includes(interventionType)
      ? [...INTERVENTION_TYPES, interventionType]
      : INTERVENTION_TYPES;

  const initialIntervention = parseIntervention(initialForm.intervention);

  const hasChanges =
    form.name !== initialForm.name ||
    form.helper !== initialForm.helper ||
    form.date !== initialForm.date ||
    form.room !== initialForm.room ||
    interventionNumber !== initialIntervention.number ||
    interventionType !== initialIntervention.type;

  const unsavedGuard = useUnsavedChangesGuard(hasChanges);

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  // Sin fecha elegida, el calendario abre en la próxima reunión entre semana.
  const datePickerValue = form.date
    ? new Date(`${form.date}T12:00:00`)
    : congregation.midweekDay
    ? getNextMeetingDate(congregation.midweekDay)
    : new Date();

  /*
   * Si la congregación no tiene sala auxiliar no se pregunta la sala,
   * salvo que la asignación que se edita ya esté en la auxiliar.
   */
  const showRoomSelector =
    congregation.hasAuxiliaryRoom || initialForm.room === 'Auxiliar';

  // El ayudante es opcional; el resto de los campos es obligatorio.
  const isFormValid =
    form.name.trim().length > 0 &&
    form.date.trim().length > 0 &&
    interventionNumber !== null &&
    interventionType !== null;

  const updateField = <K extends keyof AssignmentDraft>(
    field: K,
    value: AssignmentDraft[K],
  ): void => {
    setForm(previous => ({
      ...previous,
      [field]: value,
    }));

    if (error) {
      setError('');
    }
  };

  const handleDateChange = (_: unknown, selectedDate?: Date): void => {
    setShowDatePicker(false);

    if (!selectedDate) {
      return;
    }

    updateField('date', formatDate(selectedDate));
  };

  const handleInterventionNumberChange = (value: string | null): void => {
    setInterventionNumber(value);
    setError('');
  };

  const handleInterventionTypeChange = (value: string | null): void => {
    setInterventionType(value);
    setError('');
  };

  const handleSubmit = async (): Promise<void> => {
    if (isSaving) {
      return;
    }

    if (!isFormValid || !interventionNumber || !interventionType) {
      setError('Completa el nombre, la fecha y la intervención.');

      return;
    }

    const assignment: AssignmentDraft = {
      name: form.name.trim(),
      helper: form.helper.trim(),
      date: form.date.trim(),
      intervention: composeIntervention(interventionNumber, interventionType),
      room: form.room,
    };

    setIsSaving(true);

    try {
      if (editingId) {
        await updateAssignment(editingId, assignment);

        showMessage('Cambios guardados');

        // Regresa a la pantalla desde donde se abrió la edición.
        unsavedGuard.allowLeave();
        navigation.goBack();

        return;
      }

      const saved = await createAssignment(assignment);

      showMessage('Asignación guardada');

      // Reemplaza el formulario para que "atrás" lleve al listado.
      unsavedGuard.allowLeave();
      navigation.replace('AssignmentPreview', {assignmentId: saved.id});
    } catch (saveError) {
      console.error('Error saving assignment:', saveError);

      setError('No se pudo guardar la asignación. Intenta de nuevo.');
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
        <FormSection title="Datos de la asignación">
          <InvitationTextInput
            externalLabel="Nombre"
            placeholder="Nombre del publicador"
            value={form.name}
            onChangeText={value => updateField('name', value)}
            leftIcon="account-outline"
          />

          <InvitationTextInput
            externalLabel="Ayudante (opcional)"
            placeholder="Nombre del ayudante"
            value={form.helper}
            onChangeText={value => updateField('helper', value)}
            leftIcon="account-multiple-outline"
          />

          <View>
            <Text variant="labelLarge" style={styles.label}>
              Intervención
            </Text>

            <View style={styles.interventionRow}>
              <FilterSelect
                label="Número"
                placeholder="—"
                value={interventionNumber}
                options={INTERVENTION_NUMBERS.map(number => ({
                  value: number,
                  label: number,
                }))}
                onChange={handleInterventionNumberChange}
                style={styles.interventionNumber}
              />

              <FilterSelect
                label="Tipo"
                placeholder="Selecciona"
                value={interventionType}
                options={interventionTypes.map(type => ({
                  value: type,
                  label: type,
                }))}
                onChange={handleInterventionTypeChange}
                style={styles.interventionType}
              />
            </View>
          </View>

          <InvitationDateField
            externalLabel="Fecha"
            placeholder="DD/MM/AAAA"
            value={formatDisplayDate(form.date)}
            onPress={() => setShowDatePicker(true)}
          />

          {showRoomSelector ? (
            <View>
              <Text variant="labelLarge" style={styles.label}>
                Sala
              </Text>

              <SegmentedButtons
                value={form.room}
                onValueChange={value =>
                  updateField('room', value as AssignmentRoom)
                }
                buttons={ASSIGNMENT_ROOMS.map(room => ({
                  value: room,
                  label: room,
                  icon:
                    room === 'Principal'
                      ? 'home-outline'
                      : 'home-variant-outline',
                }))}
                theme={SEGMENTED_THEME}
              />
            </View>
          ) : null}
        </FormSection>

        {error ? (
          <View
            style={[
              styles.errorContainer,
              {
                backgroundColor: theme.colors.errorContainer,
                borderColor: theme.colors.errorContainer,
              },
            ]}>
            <Text
              variant="bodyMedium"
              style={[styles.errorText, {color: theme.colors.error}]}>
              {error}
            </Text>
          </View>
        ) : null}

        <Button
          mode="contained"
          icon="content-save-outline"
          style={styles.primaryButton}
          contentStyle={styles.primaryButtonContent}
          loading={isSaving}
          disabled={isSaving}
          onPress={handleSubmit}>
          Guardar
        </Button>

        {showDatePicker ? (
          <DateTimePicker
            mode="date"
            value={datePickerValue}
            onChange={handleDateChange}
          />
        ) : null}
      </ScrollView>

      {unsavedGuard.dialog}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },

  container: {
    flexGrow: 1,
    padding: 16,
    paddingBottom: 40,
  },

  label: {
    marginBottom: 4,
  },

  interventionRow: {
    flexDirection: 'row',
    gap: 12,
  },

  interventionNumber: {
    width: 104,
  },

  interventionType: {
    flex: 1,
  },

  errorContainer: {
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 16,
  },

  errorText: {
    fontSize: 14,
    fontWeight: '500',
  },

  primaryButton: {
    borderRadius: 12,
  },

  primaryButtonContent: {
    minHeight: 48,
  },
});
