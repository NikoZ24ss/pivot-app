export type Coordinates = {
  lat: number;
  lng: number;
};

const EARTH_RADIUS_MILES = 3958.8;

function toRadians(degrees: number) {
  return (degrees * Math.PI) / 180;
}

export function haversineMiles(from: Coordinates, to: Coordinates): number {
  const dLat = toRadians(to.lat - from.lat);
  const dLng = toRadians(to.lng - from.lng);
  const lat1 = toRadians(from.lat);
  const lat2 = toRadians(to.lat);

  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return EARTH_RADIUS_MILES * c;
}

export function formatDistance(from: Coordinates | null, to: Coordinates | null): string {
  if (!from || !to) return '— mi';
  const miles = haversineMiles(from, to);
  if (miles < 0.1) return '<0.1 mi';
  return `${miles.toFixed(1)} mi`;
}

// "Nearby" should mean nearby -- a typical radius for bar-hopping to catch a
// game, not "anywhere on the continent." Once we know the user's location,
// don't surface venues further out than this.
export const NEARBY_RADIUS_MILES = 50;

// With no coordinates on one side (location permission denied, or a venue
// missing lat/lng) we can't tell whether something is nearby -- err toward
// keeping it rather than silently hiding it.
export function isWithinRadius(
  from: Coordinates | null,
  to: Coordinates | null,
  radiusMiles: number = NEARBY_RADIUS_MILES,
): boolean {
  if (!from || !to) return true;
  return haversineMiles(from, to) <= radiusMiles;
}
