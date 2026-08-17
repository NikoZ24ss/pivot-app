import type { ReactNode } from 'react';
import { StyleSheet, Text, View, type TextStyle, type ViewStyle } from 'react-native';

import { colors, FontFamily, radius } from '@/constants/theme';

type PillVariant = 'neutral' | 'emberSoft' | 'emberSolid' | 'onGradient' | 'gold' | 'blue';

type PillProps = {
  label: string;
  variant?: PillVariant;
  icon?: ReactNode;
};

export function Pill({ label, variant = 'neutral', icon }: PillProps) {
  const variantStyle = variantStyles[variant];
  return (
    <View style={[styles.pill, variantStyle.container]}>
      {icon}
      <Text style={[styles.label, variantStyle.text]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.full,
  },
  label: {
    fontFamily: FontFamily.mono,
    fontSize: 11,
  },
});

const variantStyles: Record<PillVariant, { container: ViewStyle; text: TextStyle }> = {
  neutral: {
    container: { backgroundColor: colors.navyCard },
    text: { color: colors.slate },
  },
  emberSoft: {
    container: { backgroundColor: colors.emberSoft },
    text: { color: colors.ember },
  },
  emberSolid: {
    container: { backgroundColor: colors.ember },
    text: { color: colors.mist },
  },
  onGradient: {
    container: { backgroundColor: 'rgba(255,255,255,0.18)' },
    text: { color: colors.mist },
  },
  gold: {
    container: { backgroundColor: colors.goldSoft },
    text: { color: colors.gold },
  },
  blue: {
    container: { backgroundColor: colors.blueSoft },
    text: { color: colors.blue },
  },
};
