import { StyleSheet, Text, View } from 'react-native';

import { colors, FontFamily, radius, Spacing } from '@/constants/theme';
import type { ProfileStats } from '@/types/profile';

type StatsRowProps = {
  stats: ProfileStats;
};

export function StatsRow({ stats }: StatsRowProps) {
  return (
    <View style={styles.row}>
      <StatCell value={stats.events} label="Events" />
      <StatCell value={stats.cities} label="Cities" />
      <StatCell value={stats.teams} label="Teams" />
    </View>
  );
}

function StatCell({ value, label }: { value: number; label: string }) {
  return (
    <View style={styles.cell}>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: Spacing.two,
    paddingHorizontal: Spacing.four,
  },
  cell: {
    flex: 1,
    backgroundColor: colors.navyCard,
    borderRadius: radius.md,
    paddingVertical: Spacing.three,
    alignItems: 'center',
    gap: 2,
  },
  value: {
    fontFamily: FontFamily.display,
    fontSize: 28,
    color: colors.mist,
  },
  label: {
    fontFamily: FontFamily.body,
    fontSize: 12,
    color: colors.slate,
  },
});
