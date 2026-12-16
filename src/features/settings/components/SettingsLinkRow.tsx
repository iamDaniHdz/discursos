import React from 'react';

import {Pressable, StyleSheet, View} from 'react-native';

import {Icon, Text} from 'react-native-paper';

const PRIMARY = '#345995';
const MUTED = '#5F6170';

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
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({pressed}) => [styles.row, pressed && styles.pressed]}>
      <View style={styles.iconContainer}>
        <Icon source={icon} size={22} color={PRIMARY} />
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

      <Icon source="chevron-right" size={22} color={MUTED} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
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
    backgroundColor: '#DCE8FF',
  },

  content: {
    flex: 1,
  },

  title: {
    fontWeight: '700',
  },

  description: {
    marginTop: 2,
    color: MUTED,
    lineHeight: 18,
  },
});
