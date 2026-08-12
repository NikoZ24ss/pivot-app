import { useQuery } from '@tanstack/react-query';
import * as Location from 'expo-location';

import type { Coordinates } from '@/lib/distance';

type LocationResult = {
  coords: Coordinates | null;
  permissionDenied: boolean;
};

async function fetchUserLocation(): Promise<LocationResult> {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      return { coords: null, permissionDenied: true };
    }
    const position = await Location.getCurrentPositionAsync({});
    return {
      coords: { lat: position.coords.latitude, lng: position.coords.longitude },
      permissionDenied: false,
    };
  } catch {
    return { coords: null, permissionDenied: true };
  }
}

// Every caller (Home cards, Map screen, party detail) shares this one query
// key, so the permission prompt and GPS fetch each happen at most once per
// session instead of once per consumer.
export function useUserLocation() {
  const { data, isPending } = useQuery({
    queryKey: ['user-location'],
    queryFn: fetchUserLocation,
    staleTime: Infinity,
    gcTime: Infinity,
    retry: false,
  });

  return {
    coords: data?.coords ?? null,
    loading: isPending,
    permissionDenied: data?.permissionDenied ?? false,
  };
}
