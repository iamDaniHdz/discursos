import React from 'react';

import {Pressable, View} from 'react-native';

import {Icon, Text} from 'react-native-paper';
import {makeStyles, useAppTheme} from '../../../theme';

interface SettingsLinkRowProps {
  icon: string;
  title: string;
  description?: string;
  onPress: () => void;
}

/** Fila de Ajustes que abre otra pantalla. */
export function SettingsLinkRow({
  icon,
  title,
  description,
  onPress,
}: SettingsLinkRowProps): React.JSX.Element {
  const {colors} = useAppTheme();
  const styles = useStyles();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({pressed}) => [styles.row, pressed && styles.pressed]}>
      <View style={styles.iconContainer}>
        <Icon source={icon} size={22} color={colors.primary} />
      </View>

      <View style={styles.content}>
        <Text variant="titleSmall" style={styles.title} numberOfLines={1}>
          {title}
        </Text>

        {description ? (
          <Text variant="bodySmall" style={styles.description}>
            {description}
          </Text>
        ) : null}
      </View>

      <Icon source="chevron-right" size={22} color={colors.onSurfaceVariant} />
    </Pressable>
  );
}

const useStyles = makeStyles(colors => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },

  pressed: {
    opacity: 0.6,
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
