import { useRouter } from 'expo-router';
import { Info } from 'lucide-react-native';
import { useMemo } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TeamAvatar } from '@/components/home/team-avatar';
import { CrowdEnergyBadge } from '@/components/map/crowd-energy-badge';
import { colors, FontFamily, radius, Spacing } from '@/constants/theme';
import { useUserLocation } from '@/hooks/use-user-location';
import { useWatchParties } from '@/hooks/use-watch-parties';
import { formatDistance, haversineMiles, isWithinRadius } from '@/lib/distance';
import { stripLeadingVs } from '@/lib/text';
import type { WatchParty } from '@/types/watch-party';

export default function MapScreen() {
  const router = useRouter();
  const { data, isPending, isError, isRefetching, refetch } = useWatchParties();
  const { coords: userCoords } = useUserLocation();

  const parties = useMemo(() => {
    const list = (data ?? []).filter((party) => {
      const venueCoords =
        party.venue?.lat != null && party.venue?.lng != null
          ? { lat: party.venue.lat, lng: party.venue.lng }
          : null;
      return isWithinRadius(userCoords, venueCoords);
    });
    if (!userCoords) return list;

    return [...list].sort((a, b) => {
      const aCoords = a.venue?.lat != null && a.venue?.lng != null ? a.venue : null;
      const bCoords = b.venue?.lat != null && b.venue?.lng != null ? b.venue : null;
      const aMiles = aCoords ? haversineMiles(userCoords, { lat: aCoords.lat!, lng: aCoords.lng! }) : Infinity;
      const bMiles = bCoords ? haversineMiles(userCoords, { lat: bCoords.lat!, lng: bCoords.lng! }) : Infinity;
      return aMiles - bMiles;
    });
  }, [data, userCoords]);

  function openParty(id: string) {
    router.push({ pathname: '/party/[id]', params: { id } });
  }

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <FlatList
          data={parties}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={
            <View style={styles.header}>
              <Text style={styles.title}>Map</Text>
              <View style={styles.notice}>
                <Info size={14} color={colors.slate} />
                <Text style={styles.noticeText}>
                  Live map view available in the mobile app — showing nearby watch parties as a
                  list here instead.
                </Text>
              </View>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.rowWrapper}>
              <MapListRow
                watchParty={item}
                distanceLabel={
                  item.venue?.lat != null && item.venue?.lng != null
                    ? formatDistance(userCoords, { lat: item.venue.lat, lng: item.venue.lng })
                    : '— mi'
                }
                onPress={() => openParty(item.id)}
              />
            </View>
          )}
          refreshing={isRefetching}
          onRefresh={refetch}
          ListEmptyComponent={
            isPending ? (
              <ActivityIndicator color={colors.ember} style={styles.stateIndicator} />
            ) : isError ? (
              <Text style={styles.emptyText}>Couldn&apos;t load nearby parties. Pull to retry.</Text>
            ) : (
              <Text style={styles.emptyText}>No watch parties yet.</Text>
            )
          }
        />
      </SafeAreaView>
    </View>
  );
}

type MapListRowProps = {
  watchParty: WatchParty;
  distanceLabel: string;
  onPress: () => void;
};

function MapListRow({ watchParty, distanceLabel, onPress }: MapListRowProps) {
  const opponentLabel = stripLeadingVs(watchParty.opponent);
  const venueLabel = watchParty.venue?.name ?? 'Venue TBA';
  const subtitle = opponentLabel ? `vs ${opponentLabel} · ${venueLabel}` : venueLabel;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}>
      <TeamAvatar team={watchParty.team} size={40} />
      <View style={styles.rowContent}>
        <Text style={styles.rowTeam} numberOfLines={1}>
          {watchParty.team}
        </Text>
        <Text style={styles.rowSubtitle} numberOfLines={1}>
          {subtitle}
        </Text>
        <View style={styles.rowBadgeRow}>
          <CrowdEnergyBadge attendeeCount={watchParty.attendeeCount} />
        </View>
      </View>
      <Text style={styles.rowDistance}>{distanceLabel}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.navy,
  },
  safeArea: {
    flex: 1,
  },
  listContent: {
    paddingBottom: Spacing.six,
  },
  header: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.two,
    gap: Spacing.three,
    marginBottom: Spacing.three,
  },
  title: {
    fontFamily: FontFamily.display,
    fontSize: 34,
    color: colors.mist,
    letterSpacing: 1,
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.two,
    backgroundColor: colors.navyCard,
    borderRadius: radius.sm,
    padding: Spacing.three,
  },
  noticeText: {
    flex: 1,
    fontFamily: FontFamily.body,
    fontSize: 13,
    color: colors.slate,
    lineHeight: 18,
  },
  rowWrapper: {
    paddingHorizontal: Spacing.four,
    marginBottom: Spacing.two,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    backgroundColor: colors.navyCard,
    borderRadius: radius.md,
    padding: Spacing.three,
  },
  rowPressed: {
    backgroundColor: colors.navyCardHi,
  },
  rowContent: {
    flex: 1,
    gap: 2,
  },
  rowTeam: {
    fontFamily: FontFamily.bodyBold,
    fontSize: 15,
    color: colors.mist,
  },
  rowSubtitle: {
    fontFamily: FontFamily.body,
    fontSize: 13,
    color: colors.slate,
  },
  rowBadgeRow: {
    flexDirection: 'row',
    marginTop: 2,
  },
  rowDistance: {
    fontFamily: FontFamily.mono,
    fontSize: 12,
    color: colors.slate,
  },
  emptyText: {
    fontFamily: FontFamily.body,
    fontSize: 14,
    color: colors.slate,
    textAlign: 'center',
    marginTop: Spacing.six,
    paddingHorizontal: Spacing.four,
  },
  stateIndicator: {
    marginTop: Spacing.six,
  },
});
