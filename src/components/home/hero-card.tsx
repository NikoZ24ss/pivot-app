import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';

import { Pill } from '@/components/home/pill';
import { colors, FontFamily, Spacing } from '@/constants/theme';
import { formatKickoffCountdown } from '@/lib/format-time';
import { stripLeadingVs } from '@/lib/text';
import type { WatchParty } from '@/types/watch-party';

type HeroCardProps = {
  watchParty: WatchParty;
};

export function HeroCard({ watchParty }: HeroCardProps) {
  return (
    <LinearGradient
      colors={[colors.blue, colors.navyCardHi]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.card}>
      <View style={styles.eyebrowRow}>
        <Text style={styles.eyebrow}>NEXT UP</Text>
        {watchParty.isLive && <Pill label="LIVE SOON" variant="emberSolid" />}
      </View>
      <Text style={styles.matchup} numberOfLines={2}>
        {watchParty.team} <Text style={styles.vs}>vs</Text> {stripLeadingVs(watchParty.opponent)}
      </Text>
      <View style={styles.footer}>
        <Text style={styles.kickoff}>{formatKickoffCountdown(new Date(watchParty.startsAt))}</Text>
        <Pill
          label={`${watchParty.attendeeCount} going`}
          variant="onGradient"
          icon={<Feather name="users" size={11} color={colors.mist} />}
        />
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    padding: Spacing.four,
    gap: Spacing.two,
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  eyebrow: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 11,
    letterSpacing: 1.5,
    color: 'rgba(244,248,251,0.7)',
  },
  matchup: {
    fontFamily: FontFamily.display,
    fontSize: 32,
    lineHeight: 34,
    color: colors.mist,
  },
  vs: {
    fontFamily: FontFamily.body,
    fontSize: 18,
    color: 'rgba(244,248,251,0.7)',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.one,
  },
  kickoff: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 14,
    color: colors.mist,
  },
});
