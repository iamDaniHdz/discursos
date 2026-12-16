import { HelperText, Text, TextInput, useTheme } from 'react-native-paper';
import type { ComponentProps } from 'react';
import { View, StyleProp, TextStyle, ViewStyle} from 'react-native';
import {makeStyles, useAppTheme} from '../../../theme';
interface InvitationTextInputProps {
  value: string;
  onChangeText: (value: string) => void;

  label?: string;
  placeholder?: string;
  externalLabel?: string;
  leftIcon?: ComponentProps<typeof TextInput.Icon>['icon'];

  error?: string;
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad';
  multiline?: boolean;
  numberOfLines?: number;
  disabled?: boolean;
  maxLength?: number;

  inputStyle?: StyleProp<ViewStyle>;
  /** Estilo del texto dentro del campo (por ejemplo, su relleno). */
  contentStyle?: StyleProp<TextStyle>;
}

export function InvitationTextInput({
  value,
  onChangeText,
  label,
  placeholder,
  externalLabel,
  leftIcon,
  error,
  keyboardType = 'default',
  multiline = false,
  numberOfLines = 1,
  disabled = false,
  maxLength,
  inputStyle,
  contentStyle,
}: InvitationTextInputProps): React.JSX.Element {
  const {colors} = useAppTheme();
  const styles = useStyles();
  const theme = useTheme();
  return (
    <View>
      {externalLabel && (
        <Text variant="labelLarge" style={styles.label}>
          {externalLabel}
        </Text>
      )}

      <TextInput
        mode="outlined"
        value={value}
        label={label}
        placeholder={placeholder}
        placeholderTextColor={colors.placeholder}
        onChangeText={onChangeText}
        left={
          leftIcon ? (
            <TextInput.Icon icon={leftIcon} color={theme.colors.primary} />
          ) : undefined
        }
        error={Boolean(error)}
        keyboardType={keyboardType}
        multiline={multiline}
        numberOfLines={numberOfLines}
        disabled={disabled}
        maxLength={maxLength}
        outlineStyle={styles.input}
        style={inputStyle}
        contentStyle={[multiline && styles.multilineContent, contentStyle]}
        theme={{
          colors: {
            primary: theme.colors.primary,
            outline: 'transparent',
          },
        }}
      />

      {error && (
        <HelperText type="error" visible>
          {error}
        </HelperText>
      )}
    </View>
  );
}

const useStyles = makeStyles(colors => ({
  label: {
    marginBottom: 4,
    
  },
  /*
   * Sin etiqueta interna, Paper deja el texto de varias líneas pegado
   * arriba; este relleno lo alinea con el ícono y con los demás campos.
   */
  multilineContent: {
    paddingTop: 16,
    paddingBottom: 16,
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    backgroundColor: colors.surface
  },
}));
