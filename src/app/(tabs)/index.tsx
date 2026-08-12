import { useRouter } from 'expo-router';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { HeroCard } from '@/components/home/hero-card';
import { HomeHeader } from '@/components/home/home-header';
import { WatchPartyCard } from '@/components/home/watch-party-card';
import { colors, FontFamily, Spacing } from '@/constants/theme';
import { useWatchParties } from '@/hooks/use-watch-parties';
import { useAuth } from '@/lib/auth';
import type { WatchParty } from '@/types/watch-party';

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { data, isPending, isError, isRefetching, refetch } = useWatchParties();

  const parties = data ?? [];
  const hero = parties[0];

  function openParty(watchParty: WatchParty) {
    router.push({ pathname: '/party/[id]', params: { id: watchParty.id, team: watchParty.team } });
  }

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <FlatList
          data={parties}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.cardWrapper}>
              <WatchPartyCard
                watchParty={item}
                onPress={() => openParty(item)}
                isHostedByMe={!!user && item.hostId === user.id}
              />
            </View>
          )}
          contentContainerStyle={styles.listContent}
          refreshing={isRefetching}
          onRefresh={refetch}
          ListHeaderComponent={
            <View>
              <HomeHeader />
              {hero && (
                <View style={styles.heroWrapper}>
                  <HeroCard watchParty={hero} />
                </View>
              )}
              <Text style={styles.sectionHeader}>Nearby watch parties</Text>
            </View>
          }
          ListEmptyComponent={
            isPending ? (
              <ActivityIndicator color={colors.ember} style={styles.stateIndicator} />
            ) : isError ? (
              <Text style={styles.stateText}>Couldn&apos;t load watch parties. Pull to retry.</Text>
            ) : (
              <View style={styles.stateIndicator}>
                <Text style={styles.stateText}>No watch parties yet — check back soon.</Text>
                <Pressable onPress={() => router.push('/host')} hitSlop={8}>
                  <Text style={styles.hostLink}>+ Host one</Text>
                </Pressable>
              </View>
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
  heroWrapper: {
    paddingHorizontal: Spacing.four,
    marginTop: Spacing.four,
  },
  sectionHeader: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 15,
    color: colors.mist,
    paddingHorizontal: Spacing.four,
    marginTop: Spacing.five,
    marginBottom: Spacing.two,
  },
  cardWrapper: {
    paddingHorizontal: Spacing.four,
    marginBottom: Spacing.two,
  },
  stateIndicator: {
    marginTop: Spacing.six,
    alignItems: 'center',
    gap: Spacing.two,
  },
  stateText: {
    fontFamily: FontFamily.body,
    fontSize: 14,
    color: colors.slate,
    textAlign: 'center',
    paddingHorizontal: Spacing.four,
  },
  hostLink: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 14,
    color: colors.ember,
  },
});
