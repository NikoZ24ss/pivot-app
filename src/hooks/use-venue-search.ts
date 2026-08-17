import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';

import { supabase } from '@/lib/supabase';

export type VenueSearchResult = {
  name: string;
  address: string;
  lat: number;
  lng: number;
};

const MIN_QUERY_LENGTH = 3;
const DEBOUNCE_MS = 350;

function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}

// `locationBias` only ranks nearby places higher — it is never the source of
// a venue's stored coordinates. Those come from the selected result's own
// lat/lng, returned by the places-search edge function.
export function useVenueSearch(query: string, locationBias: { lat: number; lng: number } | null) {
  const debouncedQuery = useDebouncedValue(query.trim(), DEBOUNCE_MS);
  const enabled = debouncedQuery.length >= MIN_QUERY_LENGTH;

  const { data, isFetching, error } = useQuery({
    queryKey: ['venue-search', debouncedQuery, locationBias?.lat, locationBias?.lng],
    queryFn: async (): Promise<VenueSearchResult[]> => {
      const { data, error } = await supabase.functions.invoke<{ results: VenueSearchResult[] }>(
        'places-search',
        {
          body: {
            query: debouncedQuery,
            ...(locationBias ? { lat: locationBias.lat, lng: locationBias.lng } : {}),
          },
        },
      );
      if (error) throw error;
      return data?.results ?? [];
    },
    enabled,
    staleTime: 60_000,
  });

  return {
    results: data ?? [],
    isSearching: enabled && isFetching,
    error: error instanceof Error ? error.message : null,
  };
}
