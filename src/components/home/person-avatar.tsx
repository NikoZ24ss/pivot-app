import { StyleSheet, Text, View } from 'react-native';

import { colors, FontFamily, radius } from '@/constants/theme';
import { getInitials } from '@/lib/initials';

type PersonAvatarProps = {
  name: string;
  color: string;
  size?: number;
};

export function PersonAvatar({ name, color, size = 32 }: PersonAvatarProps) {
  return (
    <View
      style={[
        styles.avatar,
        { width: size, height: size, borderRadius: radius.full, backgroundColor: color },
      ]}>
      <Text style={[styles.initials, { fontSize: size * 0.36 }]}>{getInitials(name)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    fontFamily: FontFamily.bodyBold,
    color: colors.mist,
  },
});
