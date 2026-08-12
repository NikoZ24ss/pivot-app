import { StyleSheet, Text, View } from 'react-native';

import { colors, FontFamily, radius, Spacing } from '@/constants/theme';
import { formatMemberSince } from '@/lib/format-time';
import { getInitials } from '@/lib/initials';
import type { Profile } from '@/types/profile';

type ProfileHeaderProps = {
  profile: Profile;
};

export function ProfileHeader({ profile }: ProfileHeaderProps) {
  return (
    <View style={styles.container}>
      <View style={[styles.avatar, { backgroundColor: profile.avatarColor }]}>
        <Text style={styles.avatarInitials}>{getInitials(profile.displayName)}</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {profile.displayName}
        </Text>
        <Text style={styles.memberSince}>
          Member since {formatMemberSince(new Date(profile.memberSince))}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingHorizontal: Spacing.four,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    fontFamily: FontFamily.bodyBold,
    fontSize: 24,
    color: colors.mist,
  },
  info: {
    gap: 2,
  },
  name: {
    fontFamily: FontFamily.display,
    fontSize: 28,
    color: colors.mist,
    letterSpacing: 0.5,
  },
  memberSince: {
    fontFamily: FontFamily.body,
    fontSize: 13,
    color: colors.slate,
  },
});
