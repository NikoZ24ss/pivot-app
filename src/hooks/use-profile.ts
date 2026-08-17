import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import type { FavoriteSpot, Profile, ProfileBadge, ProfileStats } from '@/types/profile';

type ProfileRow = {
  display_name: string;
  avatar_color: string;
  favorite_teams: string[] | null;
  member_since: string;
};

const profileKey = (userId: string | undefined) => ['profile', userId];

async function fetchProfile(userId: string): Promise<Profile> {
  const { data, error } = await supabase
    .from('profiles')
    .select('display_name, avatar_color, favorite_teams, member_since')
    .eq('id', userId)
    .single()
    .returns<ProfileRow>();

  if (error) throw error;

  return {
    displayName: data.display_name,
    avatarColor: data.avatar_color,
    favoriteTeams: data.favorite_teams ?? [],
    memberSince: data.member_since,
  };
}

export function useProfile() {
  const { user } = useAuth();
  const userId = user?.id;

  return useQuery({
    queryKey: profileKey(userId),
    queryFn: () => fetchProfile(userId as string),
    enabled: !!userId,
  });
}

export function useUpdateFavoriteTeams() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id;

  return useMutation({
    mutationFn: async (teams: string[]) => {
      if (!userId) throw new Error('Not signed in.');
      const { error } = await supabase.from('profiles').update({ favorite_teams: teams }).eq('id', userId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileKey(userId) });
    },
  });
}

// Shared by stats and badges so RSVP/venue/host/VIP activity is only fetched
// once per user, not once per consumer.
type ActivitySummary = {
  rsvpCount: number;
  distinctCityCount: number;
  distinctVenueCount: number;
  hostedCount: number;
  vipReservationCount: number;
};

type RsvpVenueRow = {
  watch_party: {
    venue_id: string | null;
    venue: { city: string | null } | null;
  } | null;
};

async function fetchActivitySummary(userId: string): Promise<ActivitySummary> {
  const [rsvpRes, hostedRes, vipRes] = await Promise.all([
    supabase
      .from('rsvps')
      .select('watch_party:watch_parties(venue_id, venue:venues(city))')
      .eq('user_id', userId)
      .returns<RsvpVenueRow[]>(),
    supabase.from('watch_parties').select('id', { count: 'exact', head: true }).eq('host_id', userId),
    supabase
      .from('vip_reservations')
      .select('watch_party_id', { count: 'exact', head: true })
      .eq('user_id', userId),
  ]);

  if (rsvpRes.error) throw rsvpRes.error;
  if (hostedRes.error) throw hostedRes.error;
  if (vipRes.error) throw vipRes.error;

  const rows = rsvpRes.data ?? [];
  const cities = new Set<string>();
  const venueIds = new Set<string>();

  for (const row of rows) {
    const venueId = row.watch_party?.venue_id;
    const city = row.watch_party?.venue?.city;
    if (venueId) venueIds.add(venueId);
    if (city) cities.add(city);
  }

  return {
    rsvpCount: rows.length,
    distinctCityCount: cities.size,
    distinctVenueCount: venueIds.size,
    hostedCount: hostedRes.count ?? 0,
    vipReservationCount: vipRes.count ?? 0,
  };
}

function useActivitySummary() {
  const { user } = useAuth();
  const userId = user?.id;

  return useQuery({
    queryKey: ['profile-activity-summary', userId],
    queryFn: () => fetchActivitySummary(userId as string),
    enabled: !!userId,
  });
}

export function useProfileStats() {
  const { data: profile } = useProfile();
  const { data: summary, isPending, isError } = useActivitySummary();

  const data: ProfileStats | undefined = summary
    ? {
        events: summary.rsvpCount,
        cities: summary.distinctCityCount,
        teams: profile?.favoriteTeams.length ?? 0,
      }
    : undefined;

  return { data, isPending, isError };
}

type FavoriteSpotRow = {
  watch_party_id: string;
  watch_party: {
    id: string;
    team: string;
    opponent: string | null;
    venue: { name: string } | null;
  } | null;
};

async function fetchFavoriteSpots(userId: string): Promise<FavoriteSpot[]> {
  const { data, error } = await supabase
    .from('favorites')
    .select('watch_party_id, watch_party:watch_parties(id, team, opponent, venue:venues(name))')
    .eq('user_id', userId)
    .returns<FavoriteSpotRow[]>();

  if (error) throw error;

  return (data ?? [])
    .filter((row) => !!row.watch_party)
    .map((row) => ({
      watchPartyId: row.watch_party!.id,
      team: row.watch_party!.team,
      opponent: row.watch_party!.opponent,
      venueName: row.watch_party!.venue?.name ?? null,
    }));
}

export function useFavoriteSpots() {
  const { user } = useAuth();
  const userId = user?.id;

  return useQuery({
    queryKey: ['favorite-spots', userId],
    queryFn: () => fetchFavoriteSpots(userId as string),
    enabled: !!userId,
  });
}

type BadgeRow = {
  id: string;
  name: string;
  icon: string;
  description: string | null;
};

async function fetchBadgeDefinitions(): Promise<BadgeRow[]> {
  const { data, error } = await supabase.from('badges').select('id, name, icon, description');
  if (error) throw error;
  return data ?? [];
}

function useBadgeDefinitions() {
  return useQuery({
    queryKey: ['badge-definitions'],
    queryFn: fetchBadgeDefinitions,
  });
}

const BADGE_RULES: Record<string, (summary: ActivitySummary) => boolean> = {
  'First Watch Party': (summary) => summary.rsvpCount >= 1,
  'City Hopper': (summary) => summary.distinctCityCount >= 2,
  'Loyal Fan': (summary) => summary.rsvpCount >= 5,
  'Rally Starter': (summary) => summary.hostedCount >= 1,
  'Road Warrior': (summary) => summary.distinctVenueCount >= 3,
  'Championship Watch': (summary) => summary.vipReservationCount >= 1,
};

export function useProfileBadges() {
  const { data: definitions, isPending: definitionsPending, isError: definitionsError } = useBadgeDefinitions();
  const { data: summary, isPending: summaryPending, isError: summaryError } = useActivitySummary();

  const data: ProfileBadge[] | undefined =
    definitions && summary
      ? definitions.map((badge) => ({
          id: badge.id,
          name: badge.name,
          icon: badge.icon,
          description: badge.description,
          earned: BADGE_RULES[badge.name]?.(summary) ?? false,
        }))
      : undefined;

  return {
    data,
    isPending: definitionsPending || summaryPending,
    isError: definitionsError || summaryError,
  };
}
