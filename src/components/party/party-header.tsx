import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { ChevronLeft, Crown, Heart, Pencil, Users } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Pill } from '@/components/home/pill';
import { colors, FontFamily, radius, Spacing } from '@/constants/theme';
import { stripLeadingVs } from '@/lib/text';

type PartyHeaderProps = {
  team: string;
  opponent: string | null;
  teamColor: string;
  isLive: boolean;
  isVip: boolean;
  isHostedByMe: boolean;
  attendeeCount: number | null;
  isFavorited: boolean;
  onToggleFavorite: () => void;
  onEdit?: () => void;
};

export function PartyHeader({
  team,
  opponent,
  teamColor,
  isLive,
  isVip,
  isHostedByMe,
  attendeeCount,
  isFavorited,
  onToggleFavorite,
  onEdit,
}: PartyHeaderProps) {
  const router = useRouter();
  const opponentLabel = stripLeadingVs(opponent);

  return (
    <LinearGradient colors={[teamColor, colors.navy]} style={styles.gradient}>
      <SafeAreaView edges={['top']} style={styles.topRow}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={8}
          style={({ pressed }) => [styles.circleButton, pressed && styles.circleButtonPressed]}>
          <ChevronLeft size={22} color={colors.mist} />
        </Pressable>
        <View style={styles.topRowActions}>
          {isHostedByMe && onEdit && (
            <Pressable
              onPress={onEdit}
              hitSlop={8}
              style={({ pressed }) => [styles.circleButton, pressed && styles.circleButtonPressed]}>
              <Pencil size={18} color={colors.mist} />
            </Pressable>
          )}
          <Pressable
            onPress={onToggleFavorite}
            hitSlop={8}
            style={({ pressed }) => [styles.circleButton, pressed && styles.circleButtonPressed]}>
            <Heart size={20} color={colors.mist} fill={isFavorited ? colors.mist : 'none'} />
          </Pressable>
        </View>
      </SafeAreaView>

      <View style={styles.content}>
        <View style={styles.badgeRow}>
          {isLive && <Pill label="LIVE SOON" variant="emberSolid" />}
          {isVip && (
            <Pill
              label="VIP ZONE"
              variant="gold"
              icon={<Crown size={12} color={colors.gold} />}
            />
          )}
          <Pill
            label={`${attendeeCount === null ? '—' : attendeeCount} going`}
            variant="onGradient"
            icon={<Users size={11} color={colors.mist} />}
          />
          {isHostedByMe && <Pill label="HOSTED BY YOU" variant="blue" />}
        </View>
        <Text style={styles.team} numberOfLines={2}>
          {team}
        </Text>
        {opponentLabel ? <Text style={styles.opponent}>vs {opponentLabel}</Text> : null}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    paddingBottom: Spacing.six,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.two,
  },
  topRowActions: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  circleButton: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleButtonPressed: {
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  content: {
    paddingHorizontal: Spacing.four,
    marginTop: Spacing.four,
    gap: Spacing.one,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: Spacing.one,
    flexWrap: 'wrap',
  },
  team: {
    fontFamily: FontFamily.display,
    fontSize: 42,
    color: colors.mist,
    letterSpacing: 0.5,
  },
  opponent: {
    fontFamily: FontFamily.body,
    fontSize: 16,
    color: 'rgba(244,248,251,0.85)',
  },
});
