import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo } from 'react';

import { colors } from '@/constants/theme';
import { useBlockedUsers } from '@/hooks/use-blocks';
import { supabase } from '@/lib/supabase';
import type { AttendeePreview, FeedPost, WatchPartyDetail } from '@/types/watch-party';

export const REPORT_REASONS = ['Spam', 'Harassment', 'Inappropriate', 'Other'] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];

type WatchPartyDetailRow = {
  id: string;
  host_id: string;
  venue_id: string;
  team: string;
  opponent: string | null;
  starts_at: string;
  is_vip: boolean;
  is_live: boolean;
  vip_info: string | null;
  venue: { name: string; address: string | null; lat: number | null; lng: number | null } | null;
  perks: { title: string; description: string | null }[];
};

type FeedPostRow = {
  id: string;
  message: string;
  created_at: string;
  user_id: string;
  poster: { display_name: string } | null;
  likes: { count: number }[] | null;
};

const partyKey = (id: string) => ['party-detail', id];
const attendeeCountKey = (id: string) => ['party-attendee-count', id];
const attendeesPreviewKey = (id: string, limit: number) => ['party-attendees-preview', id, limit];
const rsvpStatusKey = (id: string, userId: string | undefined) => ['party-rsvp-status', id, userId];
const favoriteStatusKey = (id: string, userId: string | undefined) => [
  'party-favorite-status',
  id,
  userId,
];
const vipStatusKey = (id: string, userId: string | undefined) => ['party-vip-status', id, userId];
const feedKey = (id: string, userId: string | undefined) => ['party-feed', id, userId];

async function fetchWatchPartyDetail(id: string): Promise<WatchPartyDetail | null> {
  const { data, error } = await supabase
    .from('watch_parties')
    .select(
      'id, host_id, venue_id, team, opponent, starts_at, is_vip, is_live, vip_info, venue:venues_geo(name, address, lat, lng), perks(title, description)',
    )
    .eq('id', id)
    .maybeSingle()
    .returns<WatchPartyDetailRow | null>();

  if (error) throw error;
  if (!data) return null;

  return {
    id: data.id,
    hostId: data.host_id,
    venueId: data.venue_id,
    team: data.team,
    opponent: data.opponent,
    startsAt: data.starts_at,
    isVip: data.is_vip,
    isLive: data.is_live,
    vipInfo: data.vip_info,
    venue: data.venue,
    perks: data.perks,
  };
}

export { partyKey };

export function useWatchPartyDetail(id: string | undefined) {
  return useQuery({
    queryKey: partyKey(id ?? ''),
    queryFn: () => fetchWatchPartyDetail(id as string),
    enabled: !!id,
  });
}

async function fetchAttendeeCount(id: string): Promise<number> {
  const { count, error } = await supabase
    .from('rsvps')
    .select('user_id', { count: 'exact', head: true })
    .eq('watch_party_id', id);

  if (error) throw error;
  return count ?? 0;
}

export function useAttendeeCount(id: string) {
  return useQuery({
    queryKey: attendeeCountKey(id),
    queryFn: () => fetchAttendeeCount(id),
  });
}

type AttendeePreviewRow = {
  user_id: string;
  profiles: { display_name: string; avatar_color: string } | null;
};

async function fetchAttendeesPreview(id: string, limit: number): Promise<AttendeePreview[]> {
  const { data, error } = await supabase
    .from('rsvps')
    .select('user_id, profiles(display_name, avatar_color)')
    .eq('watch_party_id', id)
    .order('created_at', { ascending: true })
    .limit(limit)
    .returns<AttendeePreviewRow[]>();

  if (error) throw error;

  return (data ?? []).map((row) => ({
    userId: row.user_id,
    displayName: row.profiles?.display_name ?? 'Someone',
    avatarColor: row.profiles?.avatar_color ?? colors.slateDim,
  }));
}

export function useAttendeesPreview(id: string | undefined, limit = 4) {
  return useQuery({
    queryKey: attendeesPreviewKey(id ?? '', limit),
    queryFn: () => fetchAttendeesPreview(id as string, limit),
    enabled: !!id,
  });
}

async function fetchHasRow(
  table: 'rsvps' | 'favorites' | 'vip_reservations',
  watchPartyId: string,
  userId: string,
): Promise<boolean> {
  const { data, error } = await supabase
    .from(table)
    .select('user_id')
    .eq('watch_party_id', watchPartyId)
    .eq('user_id', userId)
    .maybeSingle();

  if (error) throw error;
  return !!data;
}

export function useRsvpStatus(id: string, userId: string | undefined) {
  return useQuery({
    queryKey: rsvpStatusKey(id, userId),
    queryFn: () => fetchHasRow('rsvps', id, userId as string),
    enabled: !!userId,
  });
}

export function useFavoriteStatus(id: string, userId: string | undefined) {
  return useQuery({
    queryKey: favoriteStatusKey(id, userId),
    queryFn: () => fetchHasRow('favorites', id, userId as string),
    enabled: !!userId,
  });
}

export function useVipReservationStatus(id: string, userId: string | undefined) {
  return useQuery({
    queryKey: vipStatusKey(id, userId),
    queryFn: () => fetchHasRow('vip_reservations', id, userId as string),
    enabled: !!userId,
  });
}

async function fetchFeedPosts(watchPartyId: string, userId: string | undefined): Promise<FeedPost[]> {
  const { data: rows, error } = await supabase
    .from('feed_posts')
    .select(
      'id, message, created_at, user_id, poster:profiles!feed_posts_user_id_fkey(display_name), likes:feed_likes(count)',
    )
    .eq('watch_party_id', watchPartyId)
    .order('created_at', { ascending: false })
    .returns<FeedPostRow[]>();

  if (error) throw error;
  if (!rows || rows.length === 0) return [];

  let likedPostIds = new Set<string>();
  let reportedPostIds = new Set<string>();
  if (userId) {
    const postIds = rows.map((row) => row.id);
    const [{ data: likeRows, error: likeError }, { data: reportRows, error: reportError }] = await Promise.all([
      supabase.from('feed_likes').select('post_id').eq('user_id', userId).in('post_id', postIds),
      supabase.from('reports').select('post_id').eq('reporter_id', userId).in('post_id', postIds),
    ]);
    if (likeError) throw likeError;
    if (reportError) throw reportError;
    likedPostIds = new Set((likeRows ?? []).map((row) => row.post_id));
    reportedPostIds = new Set((reportRows ?? []).map((row) => row.post_id));
  }

  return rows.map((row) => ({
    id: row.id,
    message: row.message,
    createdAt: row.created_at,
    userId: row.user_id,
    posterName: row.poster?.display_name ?? 'Someone',
    likeCount: row.likes?.[0]?.count ?? 0,
    likedByMe: likedPostIds.has(row.id),
    reportedByMe: reportedPostIds.has(row.id),
  }));
}

export function useFeedPosts(id: string, userId: string | undefined) {
  const { data: blockedUsers } = useBlockedUsers();
  const blockedUserIds = useMemo(() => new Set((blockedUsers ?? []).map((u) => u.userId)), [blockedUsers]);

  return useQuery({
    queryKey: feedKey(id, userId),
    queryFn: () => fetchFeedPosts(id, userId),
    select: (posts) =>
      blockedUserIds.size > 0 ? posts.filter((post) => !blockedUserIds.has(post.userId)) : posts,
  });
}

async function toggleMembershipRow(
  table: 'rsvps' | 'favorites' | 'vip_reservations',
  watchPartyId: string,
  userId: string,
  wasActive: boolean,
) {
  if (wasActive) {
    const { error } = await supabase
      .from(table)
      .delete()
      .eq('watch_party_id', watchPartyId)
      .eq('user_id', userId);
    if (error) throw error;
  } else {
    const { error } = await supabase.from(table).insert({ watch_party_id: watchPartyId, user_id: userId });
    if (error) throw error;
  }
}

export function useToggleRsvp(id: string, userId: string | undefined) {
  const queryClient = useQueryClient();
  const statusKey = rsvpStatusKey(id, userId);
  const countKey = attendeeCountKey(id);

  return useMutation({
    mutationFn: async (wasActive: boolean) => {
      if (!userId) throw new Error('Not signed in.');
      await toggleMembershipRow('rsvps', id, userId, wasActive);
    },
    onMutate: async (wasActive: boolean) => {
      await queryClient.cancelQueries({ queryKey: statusKey });
      await queryClient.cancelQueries({ queryKey: countKey });
      const previousStatus = queryClient.getQueryData<boolean>(statusKey);
      const previousCount = queryClient.getQueryData<number>(countKey);
      queryClient.setQueryData(statusKey, !wasActive);
      queryClient.setQueryData(countKey, (old: number | undefined) => (old ?? 0) + (wasActive ? -1 : 1));
      return { previousStatus, previousCount };
    },
    onError: (_err, _wasActive, context) => {
      queryClient.setQueryData(statusKey, context?.previousStatus);
      queryClient.setQueryData(countKey, context?.previousCount);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: statusKey });
      queryClient.invalidateQueries({ queryKey: countKey });
    },
  });
}

export function useToggleFavorite(id: string, userId: string | undefined) {
  const queryClient = useQueryClient();
  const statusKey = favoriteStatusKey(id, userId);

  return useMutation({
    mutationFn: async (wasActive: boolean) => {
      if (!userId) throw new Error('Not signed in.');
      await toggleMembershipRow('favorites', id, userId, wasActive);
    },
    onMutate: async (wasActive: boolean) => {
      await queryClient.cancelQueries({ queryKey: statusKey });
      const previousStatus = queryClient.getQueryData<boolean>(statusKey);
      queryClient.setQueryData(statusKey, !wasActive);
      return { previousStatus };
    },
    onError: (_err, _wasActive, context) => {
      queryClient.setQueryData(statusKey, context?.previousStatus);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: statusKey });
      queryClient.invalidateQueries({ queryKey: ['favorite-spots', userId] });
    },
  });
}

export function useToggleVipReservation(id: string, userId: string | undefined) {
  const queryClient = useQueryClient();
  const statusKey = vipStatusKey(id, userId);

  return useMutation({
    mutationFn: async (wasActive: boolean) => {
      if (!userId) throw new Error('Not signed in.');
      await toggleMembershipRow('vip_reservations', id, userId, wasActive);
    },
    onMutate: async (wasActive: boolean) => {
      await queryClient.cancelQueries({ queryKey: statusKey });
      const previousStatus = queryClient.getQueryData<boolean>(statusKey);
      queryClient.setQueryData(statusKey, !wasActive);
      return { previousStatus };
    },
    onError: (_err, _wasActive, context) => {
      queryClient.setQueryData(statusKey, context?.previousStatus);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: statusKey });
    },
  });
}

export function usePostToFeed(id: string, userId: string | undefined) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (message: string) => {
      if (!userId) throw new Error('Not signed in.');
      const { error } = await supabase
        .from('feed_posts')
        .insert({ watch_party_id: id, user_id: userId, message });
      if (error) {
        if (error.code === 'P0001') {
          throw new Error("That message can't be posted — please revise it.");
        }
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['party-feed', id] });
    },
  });
}

export function useReportPost(id: string, userId: string | undefined) {
  const queryClient = useQueryClient();
  const listKey = feedKey(id, userId);

  return useMutation({
    mutationFn: async ({ postId, reason }: { postId: string; reason: ReportReason }) => {
      if (!userId) throw new Error('Not signed in.');
      const { error } = await supabase
        .from('reports')
        .insert({ post_id: postId, reporter_id: userId, reason });
      if (error) throw error;
    },
    onSuccess: (_data, { postId }) => {
      queryClient.setQueryData<FeedPost[]>(listKey, (old) =>
        (old ?? []).map((post) => (post.id === postId ? { ...post, reportedByMe: true } : post)),
      );
    },
  });
}

type ToggleLikeVars = {
  postId: string;
  wasLiked: boolean;
};

export function useToggleLike(id: string, userId: string | undefined) {
  const queryClient = useQueryClient();
  const listKey = feedKey(id, userId);

  return useMutation({
    mutationFn: async ({ postId, wasLiked }: ToggleLikeVars) => {
      if (!userId) throw new Error('Not signed in.');

      if (wasLiked) {
        const { error } = await supabase
          .from('feed_likes')
          .delete()
          .eq('post_id', postId)
          .eq('user_id', userId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('feed_likes').insert({ post_id: postId, user_id: userId });
        if (error) throw error;
      }
    },
    onMutate: async ({ postId }: ToggleLikeVars) => {
      await queryClient.cancelQueries({ queryKey: listKey });
      const previous = queryClient.getQueryData<FeedPost[]>(listKey);
      queryClient.setQueryData<FeedPost[]>(listKey, (old) =>
        (old ?? []).map((post) =>
          post.id === postId
            ? {
                ...post,
                likedByMe: !post.likedByMe,
                likeCount: post.likeCount + (post.likedByMe ? -1 : 1),
              }
            : post,
        ),
      );
      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(listKey, context.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: listKey });
    },
  });
}
