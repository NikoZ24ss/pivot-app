import { Heart } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { TeamAvatar } from '@/components/home/team-avatar';
import { colors, FontFamily, radius, Spacing } from '@/constants/theme';
import { stripLeadingVs } from '@/lib/text';
import type { FavoriteSpot } from '@/types/profile';

type FavoriteSpotCardProps = {
  spot: FavoriteSpot;
  onPress: () => void;
};

export function FavoriteSpotCard({ spot, onPress }: FavoriteSpotCardProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}>
      <TeamAvatar team={spot.team} size={40} />
      <View style={styles.content}>
        <Text style={styles.venueName} numberOfLines={1}>
          {spot.venueName ?? 'Venue TBA'}
        </Text>
        <Text style={styles.matchup} numberOfLines={1}>
          {spot.team} vs {stripLeadingVs(spot.opponent)}
        </Text>
      </View>
      <Heart size={18} color={colors.ember} fill={colors.ember} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    backgroundColor: colors.navyCard,
    borderRadius: radius.md,
    padding: Spacing.three,
  },
  cardPressed: {
    backgroundColor: colors.navyCardHi,
  },
  content: {
    flex: 1,
    gap: 2,
  },
  venueName: {
    fontFamily: FontFamily.bodyBold,
    fontSize: 15,
    color: colors.mist,
  },
  matchup: {
    fontFamily: FontFamily.body,
    fontSize: 13,
    color: colors.slate,
  },
});
