import React from 'react';

import {
  Pressable,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import {Text} from 'react-native-paper';

import {makeStyles} from '../../../theme';

import type {DirectoryGroup} from '../models/directory.types';

interface GroupSuggestionsProps {
  groups: DirectoryGroup[];
  onSelect: (group: DirectoryGroup) => void;
  style?: StyleProp<ViewStyle>;
}

/** Lista de congregaciones sugeridas debajo de un campo. */
export function GroupSuggestions({
  groups,
  onSelect,
  style,
}: GroupSuggestionsProps): React.JSX.Element | null {
  const styles = useStyles();

  if (groups.length === 0) {
    return null;
  }

  return (
    <View style={[styles.suggestions, style]}>
      {groups.map((group, index) => (
        <Pressable
          key={group.id}
          style={({pressed}) => [
            styles.suggestionItem,
            index === groups.length - 1 && styles.suggestionItemLast,
            pressed && styles.pressed,
          ]}
          onPress={() => onSelect(group)}>
          <Text variant="titleMedium" style={styles.suggestionName}>
            {group.name}
          </Text>

          {group.address ? (
            <Text
              variant="bodySmall"
              numberOfLines={2}
              style={styles.suggestionDescription}>
              {group.address}
            </Text>
          ) : null}
        </Pressable>
      ))}
    </View>
  );
}

const useStyles = makeStyles(colors => ({
  suggestions: {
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

  pressed: {
    opacity: 0.6,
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
}));
