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

const partyDetailKey = (watchPartyId: string) => ['party-detail', watchPartyId];

export function useRealtimeParty(watchPartyId: string | undefined, venueId?: string) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!watchPartyId) return;

    function invalidatePartyDetails() {
      queryClient.invalidateQueries({ queryKey: partyDetailKey(watchPartyId as string) });
      queryClient.invalidateQueries({ queryKey: ['watch-parties'] });
    }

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
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'watch_parties',
          filter: `id=eq.${watchPartyId}`,
        },
        invalidatePartyDetails,
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'perks', filter: `watch_party_id=eq.${watchPartyId}` },
        invalidatePartyDetails,
      )
      .subscribe();

    // A separate channel since it needs a different filter (by venue id, not
    // watch party id) and venueId may not be known on first render.
    const venueChannel = venueId
      ? supabase
          .channel(`party-venue-realtime-${watchPartyId}`)
          .on(
            'postgres_changes',
            { event: 'UPDATE', schema: 'public', table: 'venues', filter: `id=eq.${venueId}` },
            invalidatePartyDetails,
          )
          .subscribe()
      : null;

    return () => {
      supabase.removeChannel(channel);
      if (venueChannel) supabase.removeChannel(venueChannel);
    };
  }, [watchPartyId, venueId, queryClient]);
}
