import React, {useState} from 'react';

import {
  Pressable,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import {Menu, Text, useTheme} from 'react-native-paper';

import MaterialDesignIcons from '@react-native-vector-icons/material-design-icons';
import {makeStyles, useAppTheme} from '../../../theme';

export interface FilterSelectOption<T> {
  value: T;
  label: string;
  disabled?: boolean;
}

interface FilterSelectProps<T> {
  label: string;
  value: T;
  options: FilterSelectOption<T>[];
  onChange: (value: T) => void;
  style?: StyleProp<ViewStyle>;
  /** Texto que se muestra mientras no hay una opción elegida. */
  placeholder?: string;
}

/**
 * Selector desplegable basado en el Menu de react-native-paper.
 * Muestra una etiqueta pequeña arriba y el valor elegido abajo.
 */
export function FilterSelect<T>({
  label,
  value,
  options,
  onChange,
  style,
  placeholder = '',
}: FilterSelectProps<T>): React.JSX.Element {
  const {colors} = useAppTheme();
  const styles = useStyles();
  const theme = useTheme();
  const [visible, setVisible] = useState(false);

  const selected = options.find(option => option.value === value);

  const handleSelect = (option: FilterSelectOption<T>): void => {
    setVisible(false);
    onChange(option.value);
  };

  return (
    <View style={style}>
      <Menu
        visible={visible}
        onDismiss={() => setVisible(false)}
        anchorPosition="bottom"
        contentStyle={styles.menuContent}
        anchor={
          <Pressable
            onPress={() => setVisible(true)}
            accessibilityRole="button"
            accessibilityLabel={`${label}: ${selected?.label ?? ''}`}
            style={({pressed}) => [
              styles.field,
              {borderColor: visible ? theme.colors.primary : colors.fieldBorder},
              pressed && styles.fieldPressed,
            ]}>
            <View style={styles.fieldText}>
              <Text variant="labelSmall" style={styles.fieldLabel}>
                {label}
              </Text>
              <Text
                variant="bodyLarge"
                numberOfLines={1}
                style={selected ? undefined : styles.placeholder}>
                {selected?.label ?? placeholder}
              </Text>
            </View>

            <MaterialDesignIcons
              name={visible ? 'chevron-up' : 'chevron-down'}
              size={22}
              color={theme.colors.outline}
            />
          </Pressable>
        }>
        {options.map(option => (
          <Menu.Item
            key={String(option.value)}
            title={option.label}
            disabled={option.disabled}
            titleStyle={
              option.value === value
                ? [styles.selectedOption, {color: theme.colors.primary}]
                : undefined
            }
            onPress={() => handleSelect(option)}
          />
        ))}
      </Menu>
    </View>
  );
}

const useStyles = makeStyles(colors => ({
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 52,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderRadius: 12,
    backgroundColor: colors.surface,
  },

  fieldPressed: {
    opacity: 0.7,
  },

  fieldText: {
    flex: 1,
  },

  fieldLabel: {
    color: colors.textLabel,
    fontWeight: '600',
  },

  placeholder: {
    color: colors.placeholder,
  },

  selectedOption: {
    fontWeight: '700',
  },

  menuContent: {
    backgroundColor: colors.surface,
  },
}));
