import { StyleSheet, Text, View } from 'react-native';

import { FontFamily, radius } from '@/constants/theme';
import { getCrowdEnergy } from '@/lib/crowd-energy';

type CrowdEnergyBadgeProps = {
  attendeeCount: number;
};

// Tinted background is computed from the tier color via hex+alpha rather than
// a fixed "soft" token, since colors.slateDim (the "quiet" tier) has no soft
// variant defined -- this way one badge works for all three tiers.
export function CrowdEnergyBadge({ attendeeCount }: CrowdEnergyBadgeProps) {
  const energy = getCrowdEnergy(attendeeCount);
  const Icon = energy.icon;

  return (
    <View style={[styles.badge, { backgroundColor: `${energy.color}29` }]}>
      <Icon size={11} color={energy.color} />
      <Text style={[styles.label, { color: energy.color }]}>{energy.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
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
