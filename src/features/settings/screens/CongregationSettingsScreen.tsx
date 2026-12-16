import React, {useState} from 'react';

import {Pressable, ScrollView, View} from 'react-native';

import DateTimePicker from '@react-native-community/datetimepicker';
import MaterialDesignIcons from '@react-native-vector-icons/material-design-icons';

import {Button, Icon, Switch, Text, useTheme} from 'react-native-paper';

import groupsJson from '../../../data/groups.json';
import {FilterSelect} from '../../invitations/components/FilterSelect';
import {FormSection} from '../../invitations/components/FormSection';
import {InvitationTextInput} from '../../invitations/components/InvitationTextInput';
import {formatDisplayTime} from '../../invitations/utils/date.utils';
import {useFeedback} from '../../../shared/feedback/FeedbackContext';
import {useUnsavedChangesGuard} from '../../../shared/hooks/useUnsavedChangesGuard';
import {useSettings} from '../context/SettingsContext';
import {WEEK_DAYS} from '../constants/settings.constants';

import type {Group} from '../../invitations/models/group.types';
import type {CongregationSettings, WeekDay} from '../models/settings.types';
import type {CongregationSettingsScreenProps} from '../../../navigation/navigation.types';
import {makeStyles} from '../../../theme';

const groups = groupsJson as Group[];

type MeetingKind = 'weekend' | 'midweek';

function toWeekDay(value: number): WeekDay | null {
  return value >= 1 && value <= 7 ? (value as WeekDay) : null;
}

/** "19:00:00" → "19:00" */
function toShortTime(time: string): string {
  return /^\d{2}:\d{2}/.test(time) ? time.slice(0, 5) : '';
}

function formatTime(date: Date): string {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');

  return `${hours}:${minutes}`;
}

interface TimeSelectProps {
  value: string;
  onPress: () => void;
}

/** Campo de hora con el mismo aspecto que los selectores de día. */
function TimeSelect({value, onPress}: TimeSelectProps): React.JSX.Element {
  const styles = useStyles();
  const theme = useTheme();

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Hora: ${value ? formatDisplayTime(value) : 'sin elegir'}`}
      style={({pressed}) => [styles.timeField, pressed && styles.pressed]}>
      <View style={styles.timeText}>
        <Text variant="labelSmall" style={styles.fieldLabel}>
          Hora
        </Text>
        <Text
          variant="bodyLarge"
          style={value ? undefined : styles.placeholder}>
          {value ? formatDisplayTime(value) : '—'}
        </Text>
      </View>

      <MaterialDesignIcons
        name="clock-outline"
        size={20}
        color={theme.colors.outline}
      />
    </Pressable>
  );
}

export function CongregationSettingsScreen({
  navigation,
}: CongregationSettingsScreenProps): React.JSX.Element {
  const styles = useStyles();
  const theme = useTheme();
  const {settings, updateCongregation} = useSettings();
  const {showMessage} = useFeedback();

  const [initialForm] = useState<CongregationSettings>(
    () => settings.congregation,
  );
  const [form, setForm] = useState<CongregationSettings>(initialForm);
  const [suggestions, setSuggestions] = useState<Group[]>([]);
  const [timePicker, setTimePicker] = useState<MeetingKind | null>(null);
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

    const query = value.trim().toLocaleLowerCase('es-MX');

    setSuggestions(
      query.length < 2
        ? []
        : groups
            .filter(group =>
              group.name.toLocaleLowerCase('es-MX').includes(query),
            )
            .slice(0, 5),
    );
  };

  // Al elegir una congregación del directorio se llenan sus datos.
  const handleSuggestionSelect = (group: Group): void => {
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

  const timePickerValue = (() => {
    const time =
      timePicker === 'midweek' ? form.midweekTime : form.weekendTime;

    return new Date(`2000-01-01T${time || '19:00'}:00`);
  })();

  const handleTimeChange = (_: unknown, selected?: Date): void => {
    const kind = timePicker;
    setTimePicker(null);

    if (!selected || !kind) {
      return;
    }

    updateField(
      kind === 'weekend' ? 'weekendTime' : 'midweekTime',
      formatTime(selected),
    );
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

  const dayOptions = [
    {value: null, label: 'Sin definir'},
    ...WEEK_DAYS,
  ];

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
            Con estos datos se llenan las invitaciones nuevas y se propone la
            fecha de la siguiente reunión.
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

            {suggestions.length > 0 ? (
              <View style={styles.suggestions}>
                {suggestions.map((group, index) => (
                  <Pressable
                    key={group.id}
                    style={({pressed}) => [
                      styles.suggestionItem,
                      index === suggestions.length - 1 &&
                        styles.suggestionItemLast,
                      pressed && styles.pressed,
                    ]}
                    onPress={() => handleSuggestionSelect(group)}>
                    <Text variant="titleMedium" style={styles.suggestionName}>
                      {group.name}
                    </Text>
                    <Text
                      variant="bodySmall"
                      numberOfLines={2}
                      style={styles.suggestionDescription}>
                      {group.address}
                    </Text>
                  </Pressable>
                ))}
              </View>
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
        </FormSection>

        <FormSection title="Reuniones">
          <View>
            <Text variant="labelLarge" style={styles.label}>
              Entre semana
            </Text>
            <View style={styles.meetingRow}>
              <FilterSelect<WeekDay | null>
                label="Día"
                placeholder="Sin definir"
                value={form.midweekDay}
                options={dayOptions}
                onChange={value => updateField('midweekDay', value)}
                style={styles.meetingDay}
              />
              <TimeSelect
                value={form.midweekTime}
                onPress={() => setTimePicker('midweek')}
              />
            </View>
          </View>

          <View>
            <Text variant="labelLarge" style={styles.label}>
              Fin de semana
            </Text>
            <View style={styles.meetingRow}>
              <FilterSelect<WeekDay | null>
                label="Día"
                placeholder="Sin definir"
                value={form.weekendDay}
                options={dayOptions}
                onChange={value => updateField('weekendDay', value)}
                style={styles.meetingDay}
              />
              <TimeSelect
                value={form.weekendTime}
                onPress={() => setTimePicker('weekend')}
              />
            </View>
          </View>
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

        {timePicker ? (
          <DateTimePicker
            mode="time"
            value={timePickerValue}
            is24Hour={false}
            onChange={handleTimeChange}
          />
        ) : null}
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

  label: {
    marginBottom: 4,
  },

  suggestions: {
    marginTop: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    overflow: 'hidden',
    backgroundColor: colors.surface,
  },

  suggestionItem: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },

  suggestionItemLast: {
    borderBottomWidth: 0,
  },

  suggestionName: {
    fontSize: 16,
    fontWeight: '600',
  },

  suggestionDescription: {
    marginTop: 3,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textLabel,
  },

  meetingRow: {
    flexDirection: 'row',
    gap: 12,
  },

  meetingDay: {
    flex: 1,
  },

  timeField: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 52,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderRadius: 12,
    borderColor: colors.fieldBorder,
    backgroundColor: colors.surface,
  },

  timeText: {
    flex: 1,
  },

  fieldLabel: {
    color: colors.textLabel,
    fontWeight: '600',
  },

  placeholder: {
    color: colors.placeholder,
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
