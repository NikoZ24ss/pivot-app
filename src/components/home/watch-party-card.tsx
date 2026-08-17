import { Clock, Crown, Gift, Heart, Navigation } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Pill } from '@/components/home/pill';
import { TeamAvatar } from '@/components/home/team-avatar';
import { colors, FontFamily, radius, Spacing } from '@/constants/theme';
import { useFavoriteStatus, useToggleFavorite } from '@/hooks/use-watch-party-detail';
import { useUserLocation } from '@/hooks/use-user-location';
import { useAuth } from '@/lib/auth';
import { formatDistance } from '@/lib/distance';
import { formatRelativeShort } from '@/lib/format-time';
import { stripLeadingVs } from '@/lib/text';
import type { WatchParty } from '@/types/watch-party';

type WatchPartyCardProps = {
  watchParty: WatchParty;
  onPress: () => void;
  isHostedByMe?: boolean;
};

export function WatchPartyCard({ watchParty, onPress, isHostedByMe }: WatchPartyCardProps) {
  const firstPerk = watchParty.perks[0];
  const { coords: userCoords } = useUserLocation();
  const { user } = useAuth();
  const userId = user?.id;
  const { data: isFavorited = false } = useFavoriteStatus(watchParty.id, userId);
  const toggleFavorite = useToggleFavorite(watchParty.id, userId);
  const venueCoords =
    watchParty.venue?.lat != null && watchParty.venue?.lng != null
      ? { lat: watchParty.venue.lat, lng: watchParty.venue.lng }
      : null;
  const distanceLabel = formatDistance(userCoords, venueCoords);
  const opponentLabel = stripLeadingVs(watchParty.opponent);
  const venueLabel = watchParty.venue?.name ?? 'Venue TBA';
  const subtitle = opponentLabel ? `vs ${opponentLabel} · ${venueLabel}` : venueLabel;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}>
      <TeamAvatar team={watchParty.team} />

      <View style={styles.content}>
        <View style={styles.titleRow}>
          <Text style={styles.team} numberOfLines={1}>
            {watchParty.team}
          </Text>
          {watchParty.isVip && <Crown size={14} color={colors.gold} />}
          {watchParty.isLive && <Pill label="LIVE SOON" variant="emberSolid" />}
          {isHostedByMe && <Pill label="HOSTED BY YOU" variant="blue" />}
        </View>

        <Text style={styles.subtitle} numberOfLines={1}>
          {subtitle}
        </Text>

        <View style={styles.chipRow}>
          <Pill label={distanceLabel} icon={<Navigation size={10} color={colors.slate} />} />
          <Pill
            label={formatRelativeShort(new Date(watchParty.startsAt))}
            icon={<Clock size={10} color={colors.slate} />}
          />
          {firstPerk && (
            <Pill
              label={firstPerk.title}
              variant="emberSoft"
              icon={<Gift size={10} color={colors.ember} />}
            />
          )}
        </View>
      </View>

      <Pressable
        hitSlop={10}
        onPress={() => toggleFavorite.mutate(isFavorited)}
        style={styles.heartButton}>
        <Heart
          size={18}
          color={isFavorited ? colors.ember : colors.slate}
          fill={isFavorited ? colors.ember : 'none'}
        />
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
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
    gap: 4,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  team: {
    fontFamily: FontFamily.bodyBold,
    fontSize: 16,
    color: colors.mist,
    flexShrink: 1,
  },
  subtitle: {
    fontFamily: FontFamily.body,
    fontSize: 13,
    color: colors.slate,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  heartButton: {
    padding: 4,
  },
});
