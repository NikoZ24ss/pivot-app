import { useMutation, useQueryClient } from '@tanstack/react-query';

import { partyKey } from '@/hooks/use-watch-party-detail';
import { supabase } from '@/lib/supabase';

export type UpdateWatchPartyInput = {
  id: string;
  venueId: string;
  team: string;
  opponent: string;
  venueName: string;
  address: string;
  coords: { lat: number; lng: number };
  startsAt: Date;
  perkTitle: string;
};

// Mirrors deriveCityFromAddress in use-create-watch-party.ts.
function deriveCityFromAddress(address: string): string {
  const parts = address
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);
  if (parts.length >= 2) return parts[parts.length - 2];
  return parts[0] ?? address;
}

export function useUpdateWatchParty() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: UpdateWatchPartyInput) => {
      const { error: venueError } = await supabase
        .from('venues')
        .update({
          name: input.venueName,
          address: input.address,
          city: deriveCityFromAddress(input.address),
          location: `SRID=4326;POINT(${input.coords.lng} ${input.coords.lat})`,
        })
        .eq('id', input.venueId);

      if (venueError) {
        console.error('Failed to update venue:', venueError);
        throw new Error(venueError.message);
      }

      const { error: partyError } = await supabase
        .from('watch_parties')
        .update({
          team: input.team,
          opponent: input.opponent || null,
          starts_at: input.startsAt.toISOString(),
        })
        .eq('id', input.id);

      if (partyError) {
        console.error('Failed to update watch party:', partyError);
        throw new Error(partyError.message);
      }

      // Mirrors creation's "one perk" assumption: replace whatever's there.
      const { error: deletePerksError } = await supabase
        .from('perks')
        .delete()
        .eq('watch_party_id', input.id);

      if (deletePerksError) {
        console.error('Failed to clear perks:', deletePerksError);
        throw new Error(deletePerksError.message);
      }

      if (input.perkTitle) {
        const { error: perkError } = await supabase
          .from('perks')
          .insert({ watch_party_id: input.id, title: input.perkTitle });

        if (perkError) {
          console.error('Failed to create perk:', perkError);
          throw new Error(perkError.message);
        }
      }

      return { id: input.id };
    },
    onSuccess: ({ id }) => {
      queryClient.invalidateQueries({ queryKey: ['watch-parties'] });
      queryClient.invalidateQueries({ queryKey: partyKey(id) });
    },
  });
}
