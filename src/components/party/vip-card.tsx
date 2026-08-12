import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { ToggleActionButton } from '@/components/party/toggle-action-button';
import { colors, FontFamily, Spacing } from '@/constants/theme';

type VipCardProps = {
  vipInfo: string | null;
  reserved: boolean;
  onToggleReserve: () => void;
  loading?: boolean;
};

export function VipCard({ vipInfo, reserved, onToggleReserve, loading }: VipCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.titleRow}>
        <MaterialCommunityIcons name="crown" size={18} color={colors.gold} />
        <Text style={styles.title}>VIP experience</Text>
      </View>
      {vipInfo && <Text style={styles.body}>{vipInfo}</Text>}
      <ToggleActionButton
        active={reserved}
        activeLabel="✓ VIP spot reserved"
        inactiveLabel="Reserve VIP spot"
        onPress={onToggleReserve}
        loading={loading}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.goldSoft,
    borderRadius: 20,
    padding: Spacing.four,
    gap: Spacing.three,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontFamily: FontFamily.bodyBold,
    fontSize: 16,
    color: colors.mist,
  },
  body: {
    fontFamily: FontFamily.body,
    fontSize: 14,
    color: colors.slate,
    lineHeight: 20,
  },
});
