import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

import { colors, FontFamily, radius, Spacing } from '@/constants/theme';

type ToggleActionButtonProps = {
  active: boolean;
  activeLabel: string;
  inactiveLabel: string;
  onPress: () => void;
  loading?: boolean;
};

export function ToggleActionButton({
  active,
  activeLabel,
  inactiveLabel,
  onPress,
  loading,
}: ToggleActionButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={loading}
      style={({ pressed }) => [
        styles.button,
        active ? styles.buttonActive : styles.buttonInactive,
        pressed && styles.buttonPressed,
        loading && styles.buttonDisabled,
      ]}>
      {loading ? (
        <ActivityIndicator color={active ? colors.ember : colors.navy} />
      ) : (
        <Text style={[styles.label, active ? styles.labelActive : styles.labelInactive]}>
          {active ? activeLabel : inactiveLabel}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: radius.md,
    paddingVertical: Spacing.three,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonInactive: {
    backgroundColor: colors.ember,
  },
  buttonActive: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: colors.ember,
  },
  buttonPressed: {
    opacity: 0.85,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  label: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 15,
  },
  labelInactive: {
    color: colors.navy,
  },
  labelActive: {
    color: colors.ember,
  },
});
