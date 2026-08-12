import { Feather } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { colors, FontFamily, Spacing } from '@/constants/theme';
import type { WatchPartyDetailPerk } from '@/types/watch-party';

type PerksCardProps = {
  perks: WatchPartyDetailPerk[];
};

export function PerksCard({ perks }: PerksCardProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>Perks at this spot</Text>
      <View style={styles.list}>
        {perks.map((perk) => (
          <View key={perk.title} style={styles.row}>
            <View style={styles.iconWrapper}>
              <Feather name="gift" size={14} color={colors.ember} />
            </View>
            <View style={styles.perkText}>
              <Text style={styles.perkTitle}>{perk.title}</Text>
              {perk.description && <Text style={styles.perkDescription}>{perk.description}</Text>}
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.navyCard,
    borderRadius: 20,
    padding: Spacing.four,
    gap: Spacing.three,
  },
  title: {
    fontFamily: FontFamily.bodyBold,
    fontSize: 16,
    color: colors.mist,
  },
  list: {
    gap: Spacing.three,
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  iconWrapper: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.emberSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  perkText: {
    flex: 1,
    gap: 2,
  },
  perkTitle: {
    fontFamily: FontFamily.bodyBold,
    fontSize: 14,
    color: colors.mist,
  },
  perkDescription: {
    fontFamily: FontFamily.body,
    fontSize: 13,
    color: colors.slate,
  },
});
