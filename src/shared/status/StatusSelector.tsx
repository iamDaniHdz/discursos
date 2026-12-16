import React from 'react';

import {View} from 'react-native';

import {SegmentedButtons, Text} from 'react-native-paper';

import {makeStyles, useAppTheme} from '../../theme';
import {
  getStatusColors,
  SHARE_STATUSES,
  STATUS_INFO,
  type ShareStatus,
} from './status';

interface StatusSelectorProps {
  status: ShareStatus;
  onChange: (status: ShareStatus) => void;
}

/** Selector del estado en la vista de una invitación o asignación. */
export function StatusSelector({
  status,
  onChange,
}: StatusSelectorProps): React.JSX.Element {
  const styles = useStyles();
  const {colors} = useAppTheme();
  const current = getStatusColors(status, colors);

  return (
    <View style={styles.container}>
      <Text variant="labelLarge" style={styles.label}>
        Estado
      </Text>

      <SegmentedButtons
        value={status}
        onValueChange={value => onChange(value as ShareStatus)}
        buttons={SHARE_STATUSES.map(option => ({
          value: option,
          label: STATUS_INFO[option].label,
          icon: STATUS_INFO[option].icon,
          labelStyle: styles.buttonLabel,
        }))}
        theme={{
          colors: {
            outline: colors.outlineVariant,
            // La opción elegida toma el color de su estado.
            secondaryContainer: current.background,
            onSecondaryContainer: current.color,
          },
        }}
      />
    </View>
  );
}

const useStyles = makeStyles(colors => ({
  container: {
    gap: 6,
  },

  label: {
    color: colors.onSurfaceVariant,
  },

  buttonLabel: {
    fontSize: 12,
  },
}));
