import React, {useState} from 'react';

import {Pressable, View} from 'react-native';

import DateTimePicker from '@react-native-community/datetimepicker';
import MaterialDesignIcons from '@react-native-vector-icons/material-design-icons';

import {Text} from 'react-native-paper';

import {FilterSelect} from '../../invitations/components/FilterSelect';
import {formatDisplayTime} from '../../invitations/utils/date.utils';
import {WEEK_DAYS} from '../../settings/constants/settings.constants';
import {makeStyles, useAppTheme} from '../../../theme';

import type {WeekDay} from '../../settings/models/settings.types';

/** Día (o null) y hora en formato HH:mm (o vacía). */
export interface MeetingSchedule {
  day: WeekDay | null;
  time: string;
}

export interface MeetingScheduleValue {
  midweek: MeetingSchedule;
  weekend: MeetingSchedule;
}

type MeetingKind = keyof MeetingScheduleValue;

const MEETINGS: {kind: MeetingKind; label: string}[] = [
  {kind: 'midweek', label: 'Entre semana'},
  {kind: 'weekend', label: 'Fin de semana'},
];

const DAY_OPTIONS: {value: WeekDay | null; label: string}[] = [
  {value: null, label: 'Sin definir'},
  ...WEEK_DAYS,
];

/** 6 → 6 (sábado); cualquier valor fuera de 1–7 → null. */
export function toWeekDay(value: number): WeekDay | null {
  return value >= 1 && value <= 7 ? (value as WeekDay) : null;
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
  const {colors} = useAppTheme();

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Hora: ${
        value ? formatDisplayTime(value) : 'sin elegir'
      }`}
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
        color={colors.outline}
      />
    </Pressable>
  );
}

interface MeetingScheduleFieldsProps {
  value: MeetingScheduleValue;
  onChange: (value: MeetingScheduleValue) => void;
}

/** Día y hora de las reuniones entre semana y de fin de semana. */
export function MeetingScheduleFields({
  value,
  onChange,
}: MeetingScheduleFieldsProps): React.JSX.Element {
  const styles = useStyles();
  const [timePicker, setTimePicker] = useState<MeetingKind | null>(null);

  const update = (kind: MeetingKind, meeting: Partial<MeetingSchedule>) => {
    onChange({...value, [kind]: {...value[kind], ...meeting}});
  };

  const handleTimeChange = (_: unknown, selected?: Date): void => {
    const kind = timePicker;
    setTimePicker(null);

    if (selected && kind) {
      update(kind, {time: formatTime(selected)});
    }
  };

  const pickerTime = timePicker ? value[timePicker].time : '';

  return (
    <>
      {MEETINGS.map(({kind, label}) => (
        <View key={kind}>
          <Text variant="labelLarge" style={styles.label}>
            {label}
          </Text>

          <View style={styles.row}>
            <FilterSelect<WeekDay | null>
              label="Día"
              placeholder="Sin definir"
              value={value[kind].day}
              options={DAY_OPTIONS}
              onChange={day => update(kind, {day})}
              style={styles.day}
            />

            <TimeSelect
              value={value[kind].time}
              onPress={() => setTimePicker(kind)}
            />
          </View>
        </View>
      ))}

      {timePicker ? (
        <DateTimePicker
          mode="time"
          value={new Date(`2000-01-01T${pickerTime || '19:00'}:00`)}
          is24Hour={false}
          onChange={handleTimeChange}
        />
      ) : null}
    </>
  );
}

const useStyles = makeStyles(colors => ({
  label: {
    marginBottom: 4,
  },

  row: {
    flexDirection: 'row',
    gap: 12,
  },

  day: {
    flex: 1,
  },

  pressed: {
    opacity: 0.6,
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
}));
