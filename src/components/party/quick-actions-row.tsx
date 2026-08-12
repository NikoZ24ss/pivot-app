import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { Alert, Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, FontFamily, Spacing } from '@/constants/theme';

type QuickActionsRowProps = {
  address: string | null;
};

export function QuickActionsRow({ address }: QuickActionsRowProps) {
  function handleDirections() {
    if (!address) return;
    Linking.openURL(`https://maps.apple.com/?daddr=${encodeURIComponent(address)}`);
  }

  function handleGetRide() {
    Alert.alert('Uber integration coming soon');
  }

  return (
    <View style={styles.row}>
      <Pressable
        onPress={handleDirections}
        disabled={!address}
        style={({ pressed }) => [styles.button, pressed && styles.buttonPressed, !address && styles.buttonDisabled]}>
        <Feather name="navigation" size={16} color={colors.mist} />
        <Text style={styles.label}>Directions</Text>
      </Pressable>
      <Pressable
        onPress={handleGetRide}
        style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}>
        <MaterialCommunityIcons name="car" size={18} color={colors.mist} />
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
    borderRadius: 14,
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
