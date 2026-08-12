import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { colors, FontFamily, radius, Spacing } from '@/constants/theme';

type AuthTextFieldProps = TextInputProps & {
  label: string;
};

export function AuthTextField({ label, style, ...rest }: AuthTextFieldProps) {
  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        placeholderTextColor={colors.slateDim}
        style={[styles.input, style]}
        autoCapitalize="none"
        autoCorrect={false}
        {...rest}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 6,
  },
  label: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 13,
    color: colors.slate,
  },
  input: {
    backgroundColor: colors.navyCard,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.sm,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    color: colors.mist,
    fontFamily: FontFamily.body,
    fontSize: 15,
  },
});
