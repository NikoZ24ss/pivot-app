import { useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';

import { InfoCard } from '@/components/party/info-card';
import { LiveFeed } from '@/components/party/live-feed';
import { PartyHeader } from '@/components/party/party-header';
import { PerksCard } from '@/components/party/perks-card';
import { QuickActionsRow } from '@/components/party/quick-actions-row';
import { ToggleActionButton } from '@/components/party/toggle-action-button';
import { VipCard } from '@/components/party/vip-card';
import { colors, FontFamily, Spacing } from '@/constants/theme';
import { useBlockUser } from '@/hooks/use-blocks';
import { useRealtimeParty } from '@/hooks/use-realtime-party';
import {
  useAttendeeCount,
  useFavoriteStatus,
  useFeedPosts,
  usePostToFeed,
  useReportPost,
  useRsvpStatus,
  useToggleFavorite,
  useToggleLike,
  useToggleRsvp,
  useToggleVipReservation,
  useVipReservationStatus,
  useWatchPartyDetail,
} from '@/hooks/use-watch-party-detail';
import { useAuth } from '@/lib/auth';
import { getTeamColor } from '@/lib/team-color';

export default function PartyDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const userId = user?.id;

  const { data: party, isPending, isError } = useWatchPartyDetail(id);
  useRealtimeParty(id, party?.venueId);
  const {
    data: attendeeCount,
    isPending: attendeeCountPending,
    isError: attendeeCountError,
  } = useAttendeeCount(id);
  const { data: isRsvped = false } = useRsvpStatus(id, userId);
  const { data: isFavorited = false } = useFavoriteStatus(id, userId);
  const { data: isVipReserved = false } = useVipReservationStatus(id, userId);
  const {
    data: posts = [],
    isPending: postsPending,
    isError: postsError,
  } = useFeedPosts(id, userId);

  const toggleRsvp = useToggleRsvp(id, userId);
  const toggleFavorite = useToggleFavorite(id, userId);
  const toggleVip = useToggleVipReservation(id, userId);
  const postToFeed = usePostToFeed(id, userId);
  const toggleLike = useToggleLike(id, userId);
  const reportPost = useReportPost(id, userId);
  const blockUser = useBlockUser();

  if (isPending) {
    return (
      <View style={styles.centerScreen}>
        <ActivityIndicator color={colors.ember} />
      </View>
    );
  }

  if (isError || !party) {
    return (
      <View style={styles.centerScreen}>
        <Text style={styles.errorText}>We couldn&apos;t find this watch party.</Text>
      </View>
    );
  }

  const teamColor = getTeamColor(party.team);

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <PartyHeader
          team={party.team}
          opponent={party.opponent}
          teamColor={teamColor}
          isLive={party.isLive}
          isVip={party.isVip}
          isHostedByMe={!!userId && party.hostId === userId}
          attendeeCount={attendeeCountPending || attendeeCountError ? null : (attendeeCount ?? 0)}
          isFavorited={isFavorited}
          onToggleFavorite={() => toggleFavorite.mutate(isFavorited)}
          onEdit={() => router.push({ pathname: '/host', params: { partyId: party.id } })}
        />

        <View style={styles.body}>
          <InfoCard venue={party.venue} startsAt={party.startsAt} />

          <View style={styles.section}>
            <ToggleActionButton
              active={isRsvped}
              activeLabel="✓ You're going"
              inactiveLabel="RSVP"
              onPress={() => toggleRsvp.mutate(isRsvped)}
              loading={toggleRsvp.isPending}
            />
          </View>

          <View style={styles.section}>
            <QuickActionsRow address={party.venue?.address ?? null} />
          </View>

          {party.isVip && (
            <View style={styles.section}>
              <VipCard
                vipInfo={party.vipInfo}
                reserved={isVipReserved}
                onToggleReserve={() => toggleVip.mutate(isVipReserved)}
                loading={toggleVip.isPending}
              />
            </View>
          )}

          {party.perks.length > 0 && (
            <View style={styles.section}>
              <PerksCard perks={party.perks} />
            </View>
          )}

          <View style={styles.section}>
            <LiveFeed
              posts={posts}
              postsLoading={postsPending}
              postsError={postsError}
              currentUserId={userId}
              onSubmit={(message) => postToFeed.mutateAsync(message)}
              submitting={postToFeed.isPending}
              onToggleLike={(postId, wasLiked) => toggleLike.mutate({ postId, wasLiked })}
              onReport={(postId, reason) => reportPost.mutateAsync({ postId, reason })}
              onBlock={(authorId) => blockUser.mutateAsync(authorId)}
            />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.navy,
  },
  scrollContent: {
    paddingBottom: Spacing.six,
  },
  body: {
    gap: Spacing.three,
    paddingTop: Spacing.two,
  },
  section: {
    paddingHorizontal: Spacing.four,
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
