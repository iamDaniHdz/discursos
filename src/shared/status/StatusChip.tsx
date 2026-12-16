import React, {useState} from 'react';

import {Pressable, View} from 'react-native';

import {Icon, Menu, Text} from 'react-native-paper';

import {makeStyles, useAppTheme} from '../../theme';
import {
  getStatusColors,
  SHARE_STATUSES,
  STATUS_INFO,
  type ShareStatus,
} from './status';

interface StatusChipProps {
  status: ShareStatus;
  /** Si se recibe, al tocar la etiqueta se abre un menú para cambiar el estado. */
  onChange?: (status: ShareStatus) => void;
  /** Solo el ícono, para filas angostas. */
  compact?: boolean;
}

/** Etiqueta de color con el estado (Pendiente, Enviada, Confirmada). */
export function StatusChip({
  status,
  onChange,
  compact = false,
}: StatusChipProps): React.JSX.Element {
  const styles = useStyles();
  const {colors} = useAppTheme();
  const [menuVisible, setMenuVisible] = useState(false);

  const info = STATUS_INFO[status];
  const {color, background} = getStatusColors(status, colors);

  const chip = (
    <View
      style={[
        styles.chip,
        compact && styles.chipCompact,
        {backgroundColor: background},
      ]}>
      <Icon source={info.icon} size={compact ? 16 : 14} color={color} />
      {compact ? null : (
        <Text style={[styles.label, {color}]}>{info.label}</Text>
      )}
    </View>
  );

  if (!onChange) {
    return chip;
  }

  const handleSelect = (next: ShareStatus): void => {
    setMenuVisible(false);

    if (next !== status) {
      onChange(next);
    }
  };

  return (
    <Menu
      visible={menuVisible}
      onDismiss={() => setMenuVisible(false)}
      contentStyle={styles.menu}
      anchor={
        <Pressable
          onPress={() => setMenuVisible(true)}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={`Estado: ${info.label}. Toca para cambiarlo`}
          style={({pressed}) => pressed && styles.pressed}>
          {chip}
        </Pressable>
      }>
      {SHARE_STATUSES.map(option => {
        const optionColors = getStatusColors(option, colors);
        const isCurrent = option === status;

        return (
          <Menu.Item
            key={option}
            leadingIcon={STATUS_INFO[option].icon}
            title={STATUS_INFO[option].label}
            theme={{colors: {onSurfaceVariant: optionColors.color}}}
            // El estado actual se marca con el fondo de su color.
            style={isCurrent && {backgroundColor: optionColors.background}}
            titleStyle={[
              styles.menuText,
              isCurrent && styles.menuTextCurrent,
              isCurrent && {color: optionColors.color},
            ]}
            onPress={() => handleSelect(option)}
          />
        );
      })}
    </Menu>
  );
}

const useStyles = makeStyles(colors => ({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 12,
  },

  chipCompact: {
    width: 28,
    height: 28,
    paddingVertical: 0,
    paddingHorizontal: 0,
    borderRadius: 14,
    justifyContent: 'center',
  },

  label: {
    fontSize: 12,
    fontWeight: '700',
  },

  pressed: {
    opacity: 0.6,
  },

  menu: {
    backgroundColor: colors.surface,
  },

  menuText: {
    color: colors.onSurface,
  },

  menuTextCurrent: {
    fontWeight: '700',
  },
}));
