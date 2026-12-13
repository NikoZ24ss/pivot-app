import { useQuery } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';
import type { WatchParty } from '@/types/watch-party';

type WatchPartyRow = {
  id: string;
  host_id: string;
  team: string;
  opponent: string | null;
  starts_at: string;
  is_vip: boolean;
  is_live: boolean;
  venue: { name: string; address: string | null; lat: number | null; lng: number | null } | null;
};

// A watch party past its start time isn't really joinable/discoverable
// anymore, but don't cut it the instant it starts -- give it a grace window
// so a party that's actually underway still shows up.
const PAST_GRACE_HOURS = 2;

async function fetchWatchParties(): Promise<WatchParty[]> {
  const cutoff = new Date(Date.now() - PAST_GRACE_HOURS * 60 * 60 * 1000).toISOString();

  const { data: rows, error } = await supabase
    .from('watch_parties')
    .select(
      'id, host_id, team, opponent, starts_at, is_vip, is_live, venue:venues_geo(name, address, lat, lng)',
    )
    .gte('starts_at', cutoff)
    .order('starts_at', { ascending: true })
    .returns<WatchPartyRow[]>();

  if (error) throw error;
  if (!rows || rows.length === 0) return [];

  const partyIds = rows.map((row) => row.id);
  const { data: rsvpRows, error: rsvpError } = await supabase
    .from('rsvps')
    .select('watch_party_id')
    .in('watch_party_id', partyIds);

  if (rsvpError) throw rsvpError;

  const attendeeCounts = new Map<string, number>();
  for (const rsvp of rsvpRows ?? []) {
    attendeeCounts.set(rsvp.watch_party_id, (attendeeCounts.get(rsvp.watch_party_id) ?? 0) + 1);
  }

  return rows.map((row) => ({
    id: row.id,
    hostId: row.host_id,
    team: row.team,
    opponent: row.opponent,
    startsAt: row.starts_at,
    isVip: row.is_vip,
    isLive: row.is_live,
    attendeeCount: attendeeCounts.get(row.id) ?? 0,
    venue: row.venue,
  }));
}

export function useWatchParties() {
  return useQuery({
    queryKey: ['watch-parties'],
    queryFn: fetchWatchParties,
  });
}
