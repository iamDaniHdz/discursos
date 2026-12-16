import React from 'react';

import {Pressable, View} from 'react-native';

import {Icon, Switch, Text} from 'react-native-paper';

import {makeStyles, useAppTheme} from '../../../theme';

interface SettingsSwitchRowProps {
  icon: string;
  title: string;
  description?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
}

/** Fila de Ajustes que activa o desactiva una opción. */
export function SettingsSwitchRow({
  icon,
  title,
  description,
  value,
  onValueChange,
}: SettingsSwitchRowProps): React.JSX.Element {
  const styles = useStyles();
  const {colors} = useAppTheme();

  return (
    <Pressable
      onPress={() => onValueChange(!value)}
      accessibilityRole="switch"
      accessibilityState={{checked: value}}
      style={styles.row}>
      <View style={styles.iconContainer}>
        <Icon source={icon} size={22} color={colors.primary} />
      </View>

      <View style={styles.content}>
        <Text variant="titleSmall" style={styles.title}>
          {title}
        </Text>

        {description ? (
          <Text variant="bodySmall" style={styles.description}>
            {description}
          </Text>
        ) : null}
      </View>

      <Switch
        value={value}
        onValueChange={onValueChange}
        color={colors.primary}
      />
    </Pressable>
  );
}

const useStyles = makeStyles(colors => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },

  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },

  content: {
    flex: 1,
  },

  title: {
    fontWeight: '700',
  },

  description: {
    marginTop: 2,
    color: colors.onSurfaceVariant,
    lineHeight: 18,
  },
}));
