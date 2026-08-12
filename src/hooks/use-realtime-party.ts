import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import { supabase } from '@/lib/supabase';
import type { FeedPost } from '@/types/watch-party';

const feedKeyPrefix = (watchPartyId: string) => ['party-feed', watchPartyId];
const attendeeCountKey = (watchPartyId: string) => ['party-attendee-count', watchPartyId];
const rsvpStatusKeyPrefix = (watchPartyId: string) => ['party-rsvp-status', watchPartyId];

// feed_likes rows only carry post_id/user_id, not watch_party_id, so there's
// no server-side filter for "likes on this party's posts" — this checks the
// changed post_id against the party's already-cached post list instead of
// invalidating on every like anywhere in the app.
function isPostInParty(queryClient: ReturnType<typeof useQueryClient>, watchPartyId: string, postId: unknown) {
  const entries = queryClient.getQueriesData<FeedPost[]>({ queryKey: feedKeyPrefix(watchPartyId) });
  return entries.some(([, posts]) => posts?.some((post) => post.id === postId));
}

export function useRealtimeParty(watchPartyId: string | undefined) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!watchPartyId) return;

    const channel = supabase
      .channel(`party-realtime-${watchPartyId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'feed_posts',
          filter: `watch_party_id=eq.${watchPartyId}`,
        },
        () => {
          queryClient.invalidateQueries({ queryKey: feedKeyPrefix(watchPartyId) });
        },
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'feed_likes' },
        (payload) => {
          const postId = (payload.new as { post_id?: string })?.post_id ?? (payload.old as { post_id?: string })?.post_id;
          if (postId && isPostInParty(queryClient, watchPartyId, postId)) {
            queryClient.invalidateQueries({ queryKey: feedKeyPrefix(watchPartyId) });
          }
        },
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'rsvps',
          filter: `watch_party_id=eq.${watchPartyId}`,
        },
        () => {
          queryClient.invalidateQueries({ queryKey: attendeeCountKey(watchPartyId) });
          queryClient.invalidateQueries({ queryKey: rsvpStatusKeyPrefix(watchPartyId) });
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [watchPartyId, queryClient]);
}
