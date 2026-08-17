import { useRouter } from 'expo-router';
import { Bell, MapPin, Plus, Search, X } from 'lucide-react-native';
import type { ComponentType } from 'react';
import { useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { colors, FontFamily, radius, Spacing } from '@/constants/theme';
import { useUnreadNotificationCount } from '@/hooks/use-notifications';

type LucideIcon = ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;

type IconButtonProps = {
  icon: LucideIcon;
  background?: string;
  onPress?: () => void;
  showBadge?: boolean;
};

function IconButton({ icon: Icon, background = colors.navyCard, onPress, showBadge }: IconButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.iconButton,
        { backgroundColor: background },
        pressed && styles.iconButtonPressed,
      ]}>
      <Icon size={18} color={colors.mist} />
      {showBadge && <View style={styles.badgeDot} />}
    </Pressable>
  );
}

type HomeHeaderProps = {
  searchActive: boolean;
  searchQuery: string;
  onToggleSearch: () => void;
  onSearchQueryChange: (text: string) => void;
};

export function HomeHeader({
  searchActive,
  searchQuery,
  onToggleSearch,
  onSearchQueryChange,
}: HomeHeaderProps) {
  const router = useRouter();
  const unreadCount = useUnreadNotificationCount();
  const [fade] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.timing(fade, {
      toValue: searchActive ? 1 : 0,
      duration: 180,
      useNativeDriver: true,
    }).start();
  }, [searchActive, fade]);

  if (searchActive) {
    return (
      <Animated.View
        style={[
          styles.searchRow,
          {
            opacity: fade,
            transform: [{ translateY: fade.interpolate({ inputRange: [0, 1], outputRange: [-6, 0] }) }],
          },
        ]}>
        <Search size={16} color={colors.slate} />
        <TextInput
          autoFocus
          value={searchQuery}
          onChangeText={onSearchQueryChange}
          placeholder="Search team, opponent, or venue"
          placeholderTextColor={colors.slate}
          style={styles.searchInput}
        />
        <Pressable onPress={onToggleSearch} hitSlop={8}>
          <X size={20} color={colors.mist} />
        </Pressable>
      </Animated.View>
    );
  }

  return (
    <View style={styles.container}>
      <View>
        <Text style={styles.title}>PIVOT</Text>
        <View style={styles.locationRow}>
          <MapPin size={12} color={colors.slate} />
          <Text style={styles.locationText}>Orlando, FL</Text>
        </View>
      </View>
      <View style={styles.actions}>
        <IconButton icon={Search} onPress={onToggleSearch} />
        <IconButton icon={Bell} onPress={() => router.push('/alerts')} showBadge={unreadCount > 0} />
        <IconButton icon={Plus} background={colors.ember} onPress={() => router.push('/host')} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.two,
  },
  title: {
    fontFamily: FontFamily.display,
    fontSize: 34,
    color: colors.mist,
    letterSpacing: 1,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  locationText: {
    fontFamily: FontFamily.body,
    fontSize: 13,
    color: colors.slate,
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  iconButton: {
    width: 38,
    height: 38,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconButtonPressed: {
    opacity: 0.7,
  },
  badgeDot: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 8,
    height: 8,
    borderRadius: radius.full,
    backgroundColor: colors.ember,
    borderWidth: 1.5,
    borderColor: colors.navyCard,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    marginHorizontal: Spacing.four,
    marginTop: Spacing.two,
    paddingHorizontal: Spacing.three,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.navyCard,
  },
  searchInput: {
    flex: 1,
    fontFamily: FontFamily.body,
    fontSize: 15,
    color: colors.mist,
  },
});
