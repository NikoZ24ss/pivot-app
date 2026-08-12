import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, FontFamily, Spacing } from '@/constants/theme';
import { formatTimeAgo } from '@/lib/format-time';
import type { AppNotification } from '@/types/notification';

function NotificationIcon({ kind }: { kind: string }) {
  const size = 18;
  const color = colors.ember;

  switch (kind) {
    case 'flame':
      return <MaterialCommunityIcons name="fire" size={size} color={color} />;
    case 'users':
      return <Feather name="users" size={size} color={color} />;
    case 'trophy':
      return <MaterialCommunityIcons name="trophy" size={size} color={color} />;
    case 'award':
      return <MaterialCommunityIcons name="medal" size={size} color={color} />;
    default:
      return <Feather name="bell" size={size} color={color} />;
  }
}

type NotificationRowProps = {
  notification: AppNotification;
  onPress: () => void;
};

export function NotificationRow({ notification, onPress }: NotificationRowProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: notification.read ? colors.navyCard : colors.navyCardHi },
        pressed && styles.cardPressed,
      ]}>
      <View style={styles.iconCircle}>
        <NotificationIcon kind={notification.kind} />
      </View>

      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>
          {notification.title}
        </Text>
        <Text style={styles.body} numberOfLines={2}>
          {notification.body}
        </Text>
        <Text style={styles.timestamp}>{formatTimeAgo(new Date(notification.createdAt))}</Text>
      </View>

      {!notification.read && <View style={styles.unreadDot} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.three,
    borderRadius: 16,
    padding: Spacing.three,
  },
  cardPressed: {
    opacity: 0.85,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.emberSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontFamily: FontFamily.bodyBold,
    fontSize: 15,
    color: colors.mist,
  },
  body: {
    fontFamily: FontFamily.body,
    fontSize: 13,
    color: colors.slate,
  },
  timestamp: {
    fontFamily: FontFamily.mono,
    fontSize: 11,
    color: colors.slateDim,
    marginTop: 4,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.ember,
    marginTop: 6,
  },
});
