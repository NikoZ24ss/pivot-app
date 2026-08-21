import { CircleAlert, X } from 'lucide-react-native';
import { useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PartyMarker } from '@/components/map/party-marker';
import { PartySheet } from '@/components/map/party-sheet';
import { colors, FontFamily, radius, Spacing } from '@/constants/theme';
import { useUserLocation } from '@/hooks/use-user-location';
import { useWatchParties } from '@/hooks/use-watch-parties';
import { isWithinRadius } from '@/lib/distance';
import type { WatchParty } from '@/types/watch-party';

const ORLANDO_REGION = {
  latitude: 28.5383,
  longitude: -81.3792,
  latitudeDelta: 0.15,
  longitudeDelta: 0.15,
};

// Applied via the `customMapStyle` prop, which only takes effect with the
// Google renderer (the Android default). iOS uses Apple Maps, which has no
// equivalent styling hook, so it falls back to the stock light map there.
//
// DELIBERATE TRADEOFF, not an oversight: fully matching this dark style on
// iOS would require integrating the Google Maps SDK there too (a separate
// API key + billing setup), which is disproportionate for what it buys
// visually in this pass. Instead, the surrounding chrome (status bar, chip
// row, bottom sheet) commits fully to the dark navy aesthetic regardless of
// platform, so a lighter map on iOS reads as "a map embedded in a dark app"
// rather than a jarring mismatch. If full iOS dark styling is wanted later,
// this is the exact gap to close.
const DARK_MAP_STYLE = [
  { elementType: 'geometry', stylers: [{ color: '#0B1F33' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#0B1F33' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#9FB2C4' }] },
  { featureType: 'administrative', elementType: 'geometry', stylers: [{ color: '#16324E' }] },
  { featureType: 'poi', elementType: 'geometry', stylers: [{ color: '#122B45' }] },
  { featureType: 'poi', elementType: 'labels.text.fill', stylers: [{ color: '#6E839A' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#122B45' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#16324E' }] },
  { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#0B1F33' }] },
  { featureType: 'road', elementType: 'labels.text.fill', stylers: [{ color: '#6E839A' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#1E3F60' }] },
  { featureType: 'transit', elementType: 'geometry', stylers: [{ color: '#16324E' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#081726' }] },
  { featureType: 'water', elementType: 'labels.text.fill', stylers: [{ color: '#6E839A' }] },
];

export default function MapScreen() {
  const { data, isPending, isFetching, isError, refetch } = useWatchParties();
  const { coords: userCoords, permissionDenied } = useUserLocation();

  const parties = useMemo(
    () =>
      (data ?? []).filter((party) => {
        if (party.venue?.lat == null || party.venue?.lng == null) return false;
        return isWithinRadius(userCoords, { lat: party.venue.lat, lng: party.venue.lng });
      }),
    [data, userCoords],
  );

  const mapRef = useRef<MapView>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [errorDismissed, setErrorDismissed] = useState(false);
  const [lastIsError, setLastIsError] = useState(isError);
  const selectedParty = parties.find((party) => party.id === selectedId) ?? null;
  const showErrorBanner = isError && !errorDismissed;

  // A dismissed banner shouldn't stay hidden forever -- once a retry (or any
  // refetch) succeeds, re-arm it so a *future* failure is shown again. Adjusted
  // during render (React's recommended pattern for this), not in an effect.
  if (isError !== lastIsError) {
    setLastIsError(isError);
    if (!isError) setErrorDismissed(false);
  }

  const initialRegion = userCoords
    ? {
        latitude: userCoords.lat,
        longitude: userCoords.lng,
        latitudeDelta: 0.1,
        longitudeDelta: 0.1,
      }
    : ORLANDO_REGION;

  function handleChipPress(party: WatchParty) {
    if (party.venue?.lat == null || party.venue?.lng == null) return;
    setSelectedId(party.id);
    mapRef.current?.animateToRegion(
      {
        latitude: party.venue.lat,
        longitude: party.venue.lng,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      },
      350,
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        initialRegion={initialRegion}
        customMapStyle={Platform.OS === 'android' ? DARK_MAP_STYLE : undefined}
        showsUserLocation={!!userCoords}>
        {parties.map((party) => (
          <Marker
            key={party.id}
            coordinate={{ latitude: party.venue!.lat!, longitude: party.venue!.lng! }}
            onPress={() => setSelectedId(party.id)}
            tracksViewChanges={false}>
            <PartyMarker attendeeCount={party.attendeeCount} />
          </Marker>
        ))}
      </MapView>

      {(isPending || isFetching) && (
        <View style={styles.loadingOverlay} pointerEvents="none">
          <View style={styles.loadingChip}>
            <ActivityIndicator color={colors.ember} size="small" />
          </View>
        </View>
      )}

      {(permissionDenied || showErrorBanner) && (
        <SafeAreaView style={styles.topOverlay} edges={['top']} pointerEvents="box-none">
          <View style={styles.topNoticesColumn}>
            {showErrorBanner && (
              <View style={styles.errorNotice}>
                <CircleAlert size={14} color={colors.ember} />
                <Text style={styles.errorNoticeText}>Couldn&apos;t load nearby parties</Text>
                <Pressable onPress={() => refetch()} hitSlop={8}>
                  <Text style={styles.retryText}>Retry</Text>
                </Pressable>
                <Pressable onPress={() => setErrorDismissed(true)} hitSlop={8}>
                  <X size={14} color={colors.slate} />
                </Pressable>
              </View>
            )}
            {permissionDenied && (
              <View style={styles.locationNotice}>
                <CircleAlert size={14} color={colors.slate} />
                <Text style={styles.locationNoticeText}>Location access denied — showing Orlando</Text>
              </View>
            )}
          </View>
        </SafeAreaView>
      )}

      <SafeAreaView style={styles.bottomOverlay} edges={['bottom']} pointerEvents="box-none">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}>
          {parties.map((party) => (
            <Pressable
              key={party.id}
              onPress={() => handleChipPress(party)}
              style={[styles.chip, selectedId === party.id && styles.chipSelected]}>
              <Text style={[styles.chipText, selectedId === party.id && styles.chipTextSelected]}>
                {party.team}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </SafeAreaView>

      <PartySheet party={selectedParty} onClose={() => setSelectedId(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.navy,
  },
  topOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  topNoticesColumn: {
    alignItems: 'center',
    gap: Spacing.one,
    marginTop: Spacing.two,
  },
  locationNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.navyMid,
    borderRadius: radius.full,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
  },
  locationNoticeText: {
    fontFamily: FontFamily.body,
    fontSize: 12,
    color: colors.slate,
  },
  errorNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.navyMid,
    borderWidth: 1,
    borderColor: colors.ember,
    borderRadius: radius.full,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
  },
  errorNoticeText: {
    fontFamily: FontFamily.body,
    fontSize: 12,
    color: colors.mist,
  },
  retryText: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 12,
    color: colors.ember,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingChip: {
    backgroundColor: colors.navyMid,
    borderRadius: radius.full,
    padding: Spacing.two,
  },
  bottomOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
  chipRow: {
    gap: Spacing.two,
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.two,
  },
  chip: {
    backgroundColor: colors.navyMid,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.full,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  chipSelected: {
    backgroundColor: colors.ember,
    borderColor: colors.ember,
  },
  chipText: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 13,
    color: colors.mist,
  },
  chipTextSelected: {
    color: colors.navy,
  },
});
