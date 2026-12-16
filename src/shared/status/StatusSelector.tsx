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

interface StatusSelectorProps {
  status: ShareStatus;
  onChange: (status: ShareStatus) => void;
}

/**
 * Selector del estado en la vista de una invitación o asignación.
 * Se ve como un campo; al tocarlo despliega las opciones, cada una
 * con el color de su estado.
 */
export function StatusSelector({
  status,
  onChange,
}: StatusSelectorProps): React.JSX.Element {
  const styles = useStyles();
  const {colors} = useAppTheme();
  const [menuVisible, setMenuVisible] = useState(false);
  // El menú toma el ancho del campo.
  const [fieldWidth, setFieldWidth] = useState(0);

  const info = STATUS_INFO[status];
  const current = getStatusColors(status, colors);

  const handleSelect = (next: ShareStatus): void => {
    setMenuVisible(false);

    if (next !== status) {
      onChange(next);
    }
  };

  return (
    <View style={styles.container}>
      <Text variant="labelLarge" style={styles.label}>
        Estado
      </Text>

      <Menu
        visible={menuVisible}
        onDismiss={() => setMenuVisible(false)}
        anchorPosition="bottom"
        contentStyle={[styles.menu, fieldWidth > 0 && {width: fieldWidth}]}
        anchor={
          <Pressable
            onPress={() => setMenuVisible(true)}
            onLayout={event => setFieldWidth(event.nativeEvent.layout.width)}
            accessibilityRole="button"
            accessibilityLabel={`Estado: ${info.label}. Toca para cambiarlo`}
            style={({pressed}) => [
              styles.field,
              menuVisible && {borderColor: current.color},
              pressed && styles.pressed,
            ]}>
            <View
              style={[styles.badge, {backgroundColor: current.background}]}>
              <Icon source={info.icon} size={18} color={current.color} />
            </View>

            <Text style={[styles.fieldText, {color: current.color}]}>
              {info.label}
            </Text>

            <Icon
              source={menuVisible ? 'chevron-up' : 'chevron-down'}
              size={22}
              color={colors.onSurfaceVariant}
            />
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
              // El ícono toma el color del estado.
              theme={{colors: {onSurfaceVariant: optionColors.color}}}
              style={[
                styles.menuItem,
                isCurrent && {backgroundColor: optionColors.background},
              ]}
              contentStyle={styles.menuItemContent}
              titleStyle={[
                styles.menuText,
                {color: optionColors.color},
                isCurrent && styles.menuTextCurrent,
              ]}
              onPress={() => handleSelect(option)}
            />
          );
        })}
      </Menu>
    </View>
  );
}

const useStyles = makeStyles(colors => ({
  container: {
    gap: 8,
  },

  label: {
    color: colors.onSurfaceVariant,
  },

  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 52,
    paddingLeft: 10,
    paddingRight: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.fieldBorder,
    backgroundColor: colors.surface,
  },

  badge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },

  fieldText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
  },

  pressed: {
    opacity: 0.7,
  },

  menu: {
    backgroundColor: colors.surface,
  },

  menuItem: {
    maxWidth: undefined,
  },

  menuItemContent: {
    flex: 1,
    maxWidth: undefined,
  },

  menuText: {
    fontWeight: '600',
  },

  menuTextCurrent: {
    fontWeight: '800',
  },
}));
