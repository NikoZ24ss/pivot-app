import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BadgesGrid } from '@/components/profile/badges-grid';
import { BlockedUserRow } from '@/components/profile/blocked-user-row';
import { FavoriteSpotCard } from '@/components/profile/favorite-spot-card';
import { FollowingSection } from '@/components/profile/following-section';
import { ProfileHeader } from '@/components/profile/profile-header';
import { StatsRow } from '@/components/profile/stats-row';
import { colors, FontFamily, Spacing } from '@/constants/theme';
import { useBlockedUsers, useUnblockUser } from '@/hooks/use-blocks';
import {
  useFavoriteSpots,
  useFavoriteTeamActions,
  useProfile,
  useProfileBadges,
  useProfileStats,
} from '@/hooks/use-profile';
import { supabase } from '@/lib/supabase';

export default function ProfileScreen() {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  const { data: profile, isPending, isError } = useProfile();
  const { data: stats, isPending: statsPending, isError: statsError } = useProfileStats();
  const {
    data: favoriteSpots = [],
    isPending: favoriteSpotsPending,
    isError: favoriteSpotsError,
  } = useFavoriteSpots();
  const { data: badges = [], isPending: badgesPending, isError: badgesError } = useProfileBadges();
  const {
    data: blockedUsers = [],
    isPending: blockedUsersPending,
    isError: blockedUsersError,
  } = useBlockedUsers();
  const { addTeam, removeTeam, error: teamsError } = useFavoriteTeamActions();
  const unblockUser = useUnblockUser();

  async function handleSignOut() {
    setSigningOut(true);
    await supabase.auth.signOut();
    setSigningOut(false);
  }

  if (isPending) {
    return (
      <View style={styles.centerScreen}>
        <ActivityIndicator color={colors.ember} />
      </View>
    );
  }

  if (isError || !profile) {
    return (
      <View style={styles.centerScreen}>
        <Text style={styles.errorText}>We couldn&apos;t load your profile.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <ProfileHeader profile={profile} />

          <View style={styles.section}>
            {statsPending ? (
              <ActivityIndicator size="small" color={colors.slate} />
            ) : statsError ? (
              <Text style={styles.stateErrorText}>Couldn&apos;t load your stats.</Text>
            ) : stats ? (
              <StatsRow stats={stats} />
            ) : null}
          </View>

          <View style={styles.section}>
            <FollowingSection
              teams={profile.favoriteTeams}
              onAddTeam={addTeam}
              onRemoveTeam={removeTeam}
              error={teamsError}
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Favorite spots</Text>
            {favoriteSpotsPending ? (
              <ActivityIndicator size="small" color={colors.slate} />
            ) : favoriteSpotsError ? (
              <Text style={styles.stateErrorText}>Couldn&apos;t load your favorite spots.</Text>
            ) : favoriteSpots.length === 0 ? (
              <Text style={styles.emptyText}>Tap the heart on any watch party to save it here.</Text>
            ) : (
              <View style={styles.spotList}>
                {favoriteSpots.map((spot) => (
                  <FavoriteSpotCard
                    key={spot.watchPartyId}
                    spot={spot}
                    onPress={() =>
                      router.push({ pathname: '/party/[id]', params: { id: spot.watchPartyId } })
                    }
                  />
                ))}
              </View>
            )}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Blocked users</Text>
            {blockedUsersPending ? (
              <ActivityIndicator size="small" color={colors.slate} />
            ) : blockedUsersError ? (
              <Text style={styles.stateErrorText}>Couldn&apos;t load blocked users.</Text>
            ) : blockedUsers.length === 0 ? (
              <Text style={styles.emptyText}>You haven&apos;t blocked anyone.</Text>
            ) : (
              <View style={styles.spotList}>
                {blockedUsers.map((blocked) => (
                  <BlockedUserRow
                    key={blocked.userId}
                    user={blocked}
                    onUnblock={() => unblockUser.mutate(blocked.userId)}
                    unblocking={unblockUser.isPending && unblockUser.variables === blocked.userId}
                  />
                ))}
              </View>
            )}
          </View>

          <View style={styles.section}>
            <BadgesGrid badges={badges} isPending={badgesPending} isError={badgesError} />
          </View>

          <Pressable
            onPress={handleSignOut}
            disabled={signingOut}
            hitSlop={8}
            style={styles.signOutWrapper}>
            <Text style={[styles.signOutLabel, signingOut && styles.signOutLabelDisabled]}>
              {signingOut ? 'Signing out…' : 'Sign out'}
            </Text>
          </Pressable>
        </ScrollView>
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
  scrollContent: {
    paddingTop: Spacing.two,
    paddingBottom: Spacing.six,
    gap: Spacing.four,
  },
  section: {
    gap: Spacing.three,
  },
  sectionTitle: {
    fontFamily: FontFamily.bodyBold,
    fontSize: 16,
    color: colors.mist,
    paddingHorizontal: Spacing.four,
  },
  spotList: {
    gap: Spacing.two,
    paddingHorizontal: Spacing.four,
  },
  emptyText: {
    fontFamily: FontFamily.body,
    fontSize: 13,
    color: colors.slateDim,
    paddingHorizontal: Spacing.four,
  },
  stateErrorText: {
    fontFamily: FontFamily.body,
    fontSize: 13,
    color: colors.ember,
    paddingHorizontal: Spacing.four,
  },
  signOutWrapper: {
    alignItems: 'center',
    marginTop: Spacing.two,
  },
  signOutLabel: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 13,
    color: colors.slate,
  },
  signOutLabelDisabled: {
    opacity: 0.6,
  },
  centerScreen: {
    flex: 1,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
  },
  errorText: {
    fontFamily: FontFamily.body,
    fontSize: 15,
    color: colors.slate,
    textAlign: 'center',
  },
});
