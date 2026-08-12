import { useMutation, useQueryClient } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';

export type CreateWatchPartyInput = {
  hostId: string;
  team: string;
  opponent: string;
  venueName: string;
  address: string;
  coords: { lat: number; lng: number };
  startsAt: Date;
  perkTitle: string;
};

// Addresses are free text (e.g. "123 Main St, Orlando, FL"). `venues.city` is
// NOT NULL, so pull a best-effort city out of the comma-separated segments —
// the second-to-last part in both "Street, City, State" and "Street, City,
// State ZIP" formats.
function deriveCityFromAddress(address: string): string {
  const parts = address
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);
  if (parts.length >= 2) return parts[parts.length - 2];
  return parts[0] ?? address;
}

export function useCreateWatchParty() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreateWatchPartyInput) => {
      const { data: venue, error: venueError } = await supabase
        .from('venues')
        .insert({
          name: input.venueName,
          address: input.address,
          city: deriveCityFromAddress(input.address),
          location: `SRID=4326;POINT(${input.coords.lng} ${input.coords.lat})`,
        })
        .select('id')
        .single();

      if (venueError || !venue) {
        console.error('Failed to create venue:', venueError);
        throw new Error(venueError?.message ?? 'Could not create venue.');
      }

      const { data: party, error: partyError } = await supabase
        .from('watch_parties')
        .insert({
          host_id: input.hostId,
          venue_id: venue.id,
          team: input.team,
          opponent: input.opponent || null,
          starts_at: input.startsAt.toISOString(),
          is_live: false,
          is_vip: false,
        })
        .select('id')
        .single();

      if (partyError || !party) {
        console.error('Failed to create watch party:', partyError);
        throw new Error(partyError?.message ?? 'Could not create watch party.');
      }

      if (input.perkTitle) {
        const { error: perkError } = await supabase
          .from('perks')
          .insert({ watch_party_id: party.id, title: input.perkTitle });

        if (perkError) {
          console.error('Failed to create perk:', perkError);
          throw new Error(perkError.message);
        }
      }

      const { error: rsvpError } = await supabase
        .from('rsvps')
        .insert({ watch_party_id: party.id, user_id: input.hostId });

      if (rsvpError) {
        console.error('Failed to auto-RSVP host:', rsvpError);
        throw new Error(rsvpError.message);
      }

      return { id: party.id as string };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['watch-parties'] });
    },
  });
}
