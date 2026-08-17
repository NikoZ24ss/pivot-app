import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, FontFamily, radius, Spacing } from '@/constants/theme';
import type { BlockedUser } from '@/types/profile';

type BlockedUserRowProps = {
  user: BlockedUser;
  onUnblock: () => void;
  unblocking: boolean;
};

export function BlockedUserRow({ user, onUnblock, unblocking }: BlockedUserRowProps) {
  return (
    <View style={styles.row}>
      <Text style={styles.name} numberOfLines={1}>
        {user.displayName}
      </Text>
      <Pressable onPress={onUnblock} disabled={unblocking} hitSlop={8}>
        <Text style={[styles.unblock, unblocking && styles.unblockDisabled]}>
          {unblocking ? 'Unblocking…' : 'Unblock'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.navyCard,
    borderRadius: radius.md,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
  },
  name: {
    flex: 1,
    fontFamily: FontFamily.bodyMedium,
    fontSize: 14,
    color: colors.mist,
  },
  unblock: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 13,
    color: colors.ember,
  },
  unblockDisabled: {
    opacity: 0.5,
  },
});
