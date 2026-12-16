import React, {useState} from 'react';

import {Pressable, ScrollView, View} from 'react-native';

import {Button, Icon, Switch, Text, useTheme} from 'react-native-paper';

import {FormSection} from '../../invitations/components/FormSection';
import {InvitationTextInput} from '../../invitations/components/InvitationTextInput';
import {useFeedback} from '../../../shared/feedback/FeedbackContext';
import {useUnsavedChangesGuard} from '../../../shared/hooks/useUnsavedChangesGuard';
import {useDirectory} from '../../directory/context/DirectoryContext';
import {GroupSuggestions} from '../../directory/components/GroupSuggestions';
import {
  MeetingScheduleFields,
  toWeekDay,
  type MeetingScheduleValue,
} from '../../directory/components/MeetingScheduleFields';
import {findGroups, toShortTime} from '../../directory/utils/directory.utils';
import {useSettings} from '../context/SettingsContext';
import {makeStyles} from '../../../theme';

import type {DirectoryGroup} from '../../directory/models/directory.types';
import type {CongregationSettings} from '../models/settings.types';
import type {CongregationSettingsScreenProps} from '../../../navigation/navigation.types';

export function CongregationSettingsScreen({
  navigation,
}: CongregationSettingsScreenProps): React.JSX.Element {
  const styles = useStyles();
  const theme = useTheme();
  const {settings, updateCongregation} = useSettings();
  const {groups} = useDirectory();
  const {showMessage} = useFeedback();

  const [initialForm] = useState<CongregationSettings>(
    () => settings.congregation,
  );
  const [form, setForm] = useState<CongregationSettings>(initialForm);
  const [suggestions, setSuggestions] = useState<DirectoryGroup[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  const hasChanges = JSON.stringify(form) !== JSON.stringify(initialForm);
  const unsavedGuard = useUnsavedChangesGuard(hasChanges);

  const updateField = <K extends keyof CongregationSettings>(
    field: K,
    value: CongregationSettings[K],
  ): void => {
    setForm(previous => ({...previous, [field]: value}));
  };

  const handleNameChange = (value: string): void => {
    updateField('name', value);
    setSuggestions(findGroups(groups, value));
  };

  // Al elegir una congregación del directorio se llenan sus datos.
  const handleSuggestionSelect = (group: DirectoryGroup): void => {
    setSuggestions([]);
    setForm(previous => ({
      ...previous,
      name: group.name,
      address: group.address.replace(/\r\n/g, '\n').trim(),
      weekendDay: toWeekDay(group.wm_dow),
      weekendTime: toShortTime(group.wm_time),
      midweekDay: toWeekDay(group.mm_dow),
      midweekTime: toShortTime(group.mm_time),
    }));
  };

  const meetings: MeetingScheduleValue = {
    midweek: {day: form.midweekDay, time: form.midweekTime},
    weekend: {day: form.weekendDay, time: form.weekendTime},
  };

  const handleMeetingsChange = (value: MeetingScheduleValue): void => {
    setForm(previous => ({
      ...previous,
      midweekDay: value.midweek.day,
      midweekTime: value.midweek.time,
      weekendDay: value.weekend.day,
      weekendTime: value.weekend.time,
    }));
  };

  const handleSave = async (): Promise<void> => {
    if (isSaving) {
      return;
    }

    setIsSaving(true);

    try {
      await updateCongregation({
        ...form,
        name: form.name.trim(),
        address: form.address.trim(),
      });

      showMessage('Congregación guardada');
      unsavedGuard.allowLeave();
      navigation.goBack();
    } catch (error) {
      console.error('Error saving congregation:', error);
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
        <View style={styles.hint}>
          <Icon
            source="lightbulb-on-outline"
            size={20}
            color={theme.colors.primary}
          />
          <Text variant="bodySmall" style={styles.hintText}>
            Con estos datos se propone la fecha de la siguiente reunión en las
            asignaciones y se completa la dirección en los mensajes.
          </Text>
        </View>

        <FormSection title="Congregación">
          <View>
            <InvitationTextInput
              externalLabel="Nombre"
              placeholder="Busca o escribe tu congregación"
              value={form.name}
              onChangeText={handleNameChange}
              leftIcon="account-group-outline"
            />

            <GroupSuggestions
              groups={suggestions}
              onSelect={handleSuggestionSelect}
              style={styles.suggestions}
            />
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
        </FormSection>

        <FormSection title="Reuniones">
          <MeetingScheduleFields
            value={meetings}
            onChange={handleMeetingsChange}
          />
        </FormSection>

        <FormSection title="Salas">
          <Pressable
            onPress={() =>
              updateField('hasAuxiliaryRoom', !form.hasAuxiliaryRoom)
            }
            accessibilityRole="switch"
            accessibilityState={{checked: form.hasAuxiliaryRoom}}
            style={styles.switchRow}>
            <View style={styles.switchIcon}>
              <Icon
                source="home-variant-outline"
                size={22}
                color={theme.colors.primary}
              />
            </View>

            <View style={styles.switchContent}>
              <Text variant="titleSmall" style={styles.switchTitle}>
                Sala auxiliar
              </Text>
              <Text variant="bodySmall" style={styles.switchDescription}>
                Permite elegir la sala auxiliar en las asignaciones.
              </Text>
            </View>

            <Switch
              value={form.hasAuxiliaryRoom}
              onValueChange={value => updateField('hasAuxiliaryRoom', value)}
              color={theme.colors.primary}
            />
          </Pressable>
        </FormSection>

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

  hint: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 14,
    marginBottom: 20,
    borderRadius: 12,
    backgroundColor: colors.primarySofter,
  },

  hintText: {
    flex: 1,
    color: colors.onSurfaceVariant,
    lineHeight: 18,
  },

  suggestions: {
    marginTop: 8,
  },

  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
  },

  switchIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },

  switchContent: {
    flex: 1,
  },

  switchTitle: {
    fontWeight: '700',
  },

  switchDescription: {
    marginTop: 2,
    color: colors.onSurfaceVariant,
    lineHeight: 18,
  },

  primaryButton: {
    borderRadius: 12,
  },

  primaryButtonContent: {
    minHeight: 48,
  },
}));
