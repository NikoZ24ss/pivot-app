import { Tabs } from 'expo-router';
import { Bell, House, MapPin, User } from 'lucide-react-native';
import { StyleSheet, View, type ColorValue } from 'react-native';

import { colors, radius } from '@/constants/theme';
import { useUnreadNotificationCount } from '@/hooks/use-notifications';

function BellIcon({ color, size }: { color: ColorValue; size: number }) {
  const unreadCount = useUnreadNotificationCount();

  return (
    <View>
      <Bell color={color} size={size} />
      {unreadCount > 0 && <View style={styles.badgeDot} />}
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: colors.ember,
        tabBarInactiveTintColor: colors.slateDim,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => <House color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="map"
        options={{
          title: 'Map',
          tabBarIcon: ({ color, size }) => <MapPin color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="alerts"
        options={{
          title: 'Alerts',
          tabBarIcon: ({ color, size }) => <BellIcon color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => <User color={color} size={size} />,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.navyMid,
    borderTopColor: colors.line,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  badgeDot: {
    position: 'absolute',
    top: -2,
    right: -4,
    width: 8,
    height: 8,
    borderRadius: radius.full,
    backgroundColor: colors.ember,
    borderWidth: 1.5,
    borderColor: colors.navyMid,
  },
});
