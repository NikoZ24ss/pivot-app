import { Circle, Flame, TrendingUp } from 'lucide-react-native';
import type { ComponentType } from 'react';

import { colors } from '@/constants/theme';

export type CrowdEnergyIcon = ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;

export type CrowdEnergyTier = 'electric' | 'building' | 'quiet';

export type CrowdEnergy = {
  tier: CrowdEnergyTier;
  label: string;
  color: string;
  icon: CrowdEnergyIcon;
};

// Tiers reflect the real current attendeeCount only -- no fabricated
// "+N in the last 15 min" trend claims, since we don't store historical
// snapshots to compute genuine momentum from.
export function getCrowdEnergy(attendeeCount: number): CrowdEnergy {
  if (attendeeCount >= 15) {
    return { tier: 'electric', label: 'ELECTRIC', color: colors.ember, icon: Flame };
  }
  if (attendeeCount >= 5) {
    return { tier: 'building', label: 'BUILDING', color: colors.gold, icon: TrendingUp };
  }
  return { tier: 'quiet', label: 'QUIET', color: colors.slateDim, icon: Circle };
}
