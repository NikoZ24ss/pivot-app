import { StyleSheet, Text, View } from 'react-native';

import { colors, FontFamily, radius } from '@/constants/theme';
import { getCrowdEnergy } from '@/lib/crowd-energy';

type PartyMarkerProps = {
  attendeeCount: number;
};

export function PartyMarker({ attendeeCount }: PartyMarkerProps) {
  const energy = getCrowdEnergy(attendeeCount);
  const Icon = energy.icon;

  return (
    <View style={styles.wrapper}>
      <View style={[styles.circle, { backgroundColor: energy.color }]}>
        <Icon size={18} color={colors.mist} />
      </View>
      <View style={styles.countBadge}>
        <Text style={styles.countText} numberOfLines={1}>
          {attendeeCount}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circle: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.navy,
  },
  countBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: radius.full,
    backgroundColor: colors.navy,
    borderWidth: 1.5,
    borderColor: colors.mist,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  countText: {
    fontFamily: FontFamily.mono,
    fontSize: 10,
    color: colors.mist,
  },
});
