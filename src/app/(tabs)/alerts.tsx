import { useRouter } from 'expo-router';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { NotificationRow } from '@/components/alerts/notification-row';
import { colors, FontFamily, Spacing } from '@/constants/theme';
import { useMarkNotificationRead, useNotifications } from '@/hooks/use-notifications';
import type { AppNotification } from '@/types/notification';

export default function AlertsScreen() {
  const router = useRouter();
  const { data, isPending, isError, isRefetching, refetch } = useNotifications();
  const markRead = useMarkNotificationRead();

  const notifications = data ?? [];

  function handlePress(notification: AppNotification) {
    if (!notification.read) {
      markRead.mutate(notification.id);
    }
    if (notification.watchPartyId) {
      router.push({ pathname: '/party/[id]', params: { id: notification.watchPartyId } });
    }
  }

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <FlatList
          data={notifications}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.rowWrapper}>
              <NotificationRow notification={item} onPress={() => handlePress(item)} />
            </View>
          )}
          contentContainerStyle={styles.listContent}
          refreshing={isRefetching}
          onRefresh={refetch}
          ListHeaderComponent={<Text style={styles.title}>Notifications</Text>}
          ListEmptyComponent={
            isPending ? (
              <ActivityIndicator color={colors.ember} style={styles.stateIndicator} />
            ) : isError ? (
              <Text style={styles.stateText}>Couldn&apos;t load notifications.</Text>
            ) : (
              <Text style={styles.stateText}>You&apos;re all caught up.</Text>
            )
          }
        />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.navy,
  },
  safeArea: {
    flex: 1,
  },
  listContent: {
    paddingBottom: Spacing.six,
  },
  title: {
    fontFamily: FontFamily.display,
    fontSize: 34,
    color: colors.mist,
    letterSpacing: 1,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.two,
    marginBottom: Spacing.three,
  },
  rowWrapper: {
    paddingHorizontal: Spacing.four,
    marginBottom: Spacing.two,
  },
  stateIndicator: {
    marginTop: Spacing.six,
  },
  stateText: {
    fontFamily: FontFamily.body,
    fontSize: 14,
    color: colors.slate,
    textAlign: 'center',
    marginTop: Spacing.six,
    paddingHorizontal: Spacing.four,
  },
});
