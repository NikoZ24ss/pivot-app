import { StyleSheet, Text, View } from 'react-native';

import { FontFamily, colors } from '@/constants/theme';
import { getInitials } from '@/lib/initials';
import { getTeamColor } from '@/lib/team-color';

type TeamAvatarProps = {
  team: string;
  size?: number;
};

export function TeamAvatar({ team, size = 48 }: TeamAvatarProps) {
  const backgroundColor = getTeamColor(team);

  return (
    <View
      style={[
        styles.avatar,
        { width: size, height: size, borderRadius: size / 2, backgroundColor },
      ]}>
      <Text style={[styles.initials, { fontSize: size * 0.36 }]}>{getInitials(team)}</Text>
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
