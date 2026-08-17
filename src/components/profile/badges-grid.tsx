import { Flame, Lock, MapPin, Navigation2, Star, Trophy, Users } from 'lucide-react-native';
import type { ComponentType } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { colors, FontFamily, radius, Spacing } from '@/constants/theme';
import type { ProfileBadge } from '@/types/profile';

type LucideIcon = ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;

const BADGE_ICONS: Record<string, LucideIcon> = {
  Star,
  Navigation2,
  Flame,
  Users,
  MapPin,
  Trophy,
};

type BadgesGridProps = {
  badges: ProfileBadge[];
  isPending?: boolean;
  isError?: boolean;
};

export function BadgesGrid({ badges, isPending, isError }: BadgesGridProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Badges</Text>
      {isPending ? (
        <ActivityIndicator size="small" color={colors.slate} />
      ) : isError ? (
        <Text style={styles.stateErrorText}>Couldn&apos;t load badges.</Text>
      ) : (
        <View style={styles.grid}>
          {badges.map((badge) => (
            <BadgeCell key={badge.id} badge={badge} />
          ))}
        </View>
      )}
    </View>
  );
}

function BadgeCell({ badge }: { badge: ProfileBadge }) {
  const Icon = badge.earned ? (BADGE_ICONS[badge.icon] ?? Star) : Lock;

  return (
    <View style={styles.cell}>
      <View style={[styles.iconCircle, badge.earned ? styles.iconCircleEarned : styles.iconCircleLocked]}>
        <Icon size={20} color={badge.earned ? colors.ember : colors.slateDim} />
      </View>
      <Text
        style={[styles.name, badge.earned ? styles.nameEarned : styles.nameLocked]}
        numberOfLines={2}>
        {badge.name}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.four,
    gap: Spacing.two,
  },
  title: {
    fontFamily: FontFamily.bodyBold,
    fontSize: 16,
    color: colors.mist,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  cell: {
    width: '31%',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.navyCard,
    borderRadius: radius.md,
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.one,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircleEarned: {
    backgroundColor: colors.emberSoft,
  },
  iconCircleLocked: {
    backgroundColor: colors.navyCardHi,
  },
  name: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 11,
    textAlign: 'center',
  },
  nameEarned: {
    color: colors.mist,
  },
  nameLocked: {
    color: colors.slateDim,
  },
  stateErrorText: {
    fontFamily: FontFamily.body,
    fontSize: 13,
    color: colors.ember,
  },
});
