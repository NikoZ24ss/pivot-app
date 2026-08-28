import { Car, Navigation } from 'lucide-react-native';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, FontFamily, radius, Spacing } from '@/constants/theme';
import type { WatchPartyVenue } from '@/types/watch-party';

type QuickActionsRowProps = {
  venue: WatchPartyVenue | null;
};

export function QuickActionsRow({ venue }: QuickActionsRowProps) {
  const address = venue?.address ?? null;

  function handleDirections() {
    if (!address) return;
    Linking.openURL(`https://maps.apple.com/?daddr=${encodeURIComponent(address)}`);
  }

  async function handleGetRide() {
    if (!venue || venue.lat === null || venue.lng === null) return;

    const params = `dropoff[latitude]=${venue.lat}&dropoff[longitude]=${venue.lng}&dropoff[nickname]=${encodeURIComponent(venue.name)}`;
    const appUrl = `uber://?action=setPickup&${params}`;
    const webUrl = `https://m.uber.com/ul/?${params}`;

    const canOpenApp = await Linking.canOpenURL(appUrl);
    Linking.openURL(canOpenApp ? appUrl : webUrl);
  }

  const canGetRide = !!venue && venue.lat !== null && venue.lng !== null;

  return (
    <View style={styles.row}>
      <Pressable
        onPress={handleDirections}
        disabled={!address}
        style={({ pressed }) => [styles.button, pressed && styles.buttonPressed, !address && styles.buttonDisabled]}>
        <Navigation size={16} color={colors.mist} />
        <Text style={styles.label}>Directions</Text>
      </Pressable>
      <Pressable
        onPress={handleGetRide}
        disabled={!canGetRide}
        style={({ pressed }) => [styles.button, pressed && styles.buttonPressed, !canGetRide && styles.buttonDisabled]}>
        <Car size={18} color={colors.mist} />
        <Text style={styles.label}>Get a ride</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.navyCardHi,
    borderRadius: radius.md,
    paddingVertical: Spacing.three,
  },
  buttonPressed: {
    opacity: 0.8,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  label: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 14,
    color: colors.mist,
  },
});
