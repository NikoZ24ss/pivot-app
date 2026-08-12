import { Feather } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { Pill } from '@/components/home/pill';
import { colors, FontFamily, Spacing } from '@/constants/theme';
import { useUserLocation } from '@/hooks/use-user-location';
import { formatDistance } from '@/lib/distance';
import { formatRelativeShort } from '@/lib/format-time';
import type { WatchPartyVenue } from '@/types/watch-party';

type InfoCardProps = {
  venue: WatchPartyVenue | null;
  startsAt: string;
};

export function InfoCard({ venue, startsAt }: InfoCardProps) {
  const { coords: userCoords } = useUserLocation();
  const venueCoords = venue?.lat != null && venue?.lng != null ? { lat: venue.lat, lng: venue.lng } : null;
  const distanceLabel = formatDistance(userCoords, venueCoords);

  return (
    <View style={styles.card}>
      <Text style={styles.venueName}>{venue?.name ?? 'Venue TBA'}</Text>
      {venue?.address && <Text style={styles.address}>{venue.address}</Text>}

      <View style={styles.chipRow}>
        <Pill
          label={formatRelativeShort(new Date(startsAt))}
          icon={<Feather name="clock" size={10} color={colors.slate} />}
        />
        <Pill
          label={distanceLabel}
          icon={<Feather name="navigation" size={10} color={colors.slate} />}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.navyCard,
    borderRadius: 20,
    padding: Spacing.four,
    marginTop: -Spacing.five,
    marginHorizontal: Spacing.four,
    gap: 6,
  },
  venueName: {
    fontFamily: FontFamily.bodyBold,
    fontSize: 18,
    color: colors.mist,
  },
  address: {
    fontFamily: FontFamily.body,
    fontSize: 14,
    color: colors.slate,
  },
  chipRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: Spacing.one,
  },
});
