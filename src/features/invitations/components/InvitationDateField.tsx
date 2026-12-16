import React from 'react';

import {
  Pressable,
  View,
} from 'react-native';

import {
  HelperText,
  Text,
  TextInput,
  useTheme,
} from 'react-native-paper';
import {makeStyles, useAppTheme} from '../../../theme';

interface InvitationDateFieldProps {
  value: string;
  placeholder?: string;
  onPress: () => void;
  error?: string;
  externalLabel?: string;
}

export function InvitationDateField({
  value,
  placeholder,
  onPress,
  error,
  externalLabel,
}: InvitationDateFieldProps): React.JSX.Element {
  const {colors} = useAppTheme();
  const styles = useStyles();
  const theme = useTheme();

  return (
    <View>
      {externalLabel ? (
        <Text
          variant="labelLarge"
          style={styles.label}>
          {externalLabel}
        </Text>
      ) : null}

      <Pressable onPress={onPress}>
        <TextInput
          mode="outlined"
          placeholder={placeholder}
          placeholderTextColor={colors.placeholder}
          value={value}
          editable={false}
          pointerEvents="none"
          left={
            <TextInput.Icon
              icon="calendar-outline"
              color={theme.colors.primary}
            />
          }
          error={Boolean(error)}
          outlineStyle={styles.input}
          theme={{
            colors: {
              primary: theme.colors.primary,
              outline: 'transparent',
            },
          }}
        />
      </Pressable>

      {error ? (
        <HelperText type="error" visible>
          {error}
        </HelperText>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles(colors => ({
  label: {
    marginBottom: 4,
  },

  input: {
    borderWidth: 1,
    borderRadius: 10,
    backgroundColor: colors.surface,
  },
}));