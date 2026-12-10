// =============================================================================
// Geo Utility — Pune Region Geospatial Gatekeeper
// =============================================================================

/**
 * Pune Municipal Corporation approximate bounding box.
 * Lat: ~18.40 to 18.65, Lng: ~73.75 to 74.00
 * We use a slightly generous radius to cover PCMC, Hinjewadi, Wagholi, etc.
 */
export const PUNE_BOUNDS = {
  minLat: 18.40,
  maxLat: 18.70,
  minLng: 73.70,
  maxLng: 74.05,
} as const;

/**
 * Pune neighborhoods for the manual selector fallback.
 * Sorted alphabetically for easy scanning.
 */
export const PUNE_NEIGHBORHOODS: string[] = [
  'Aundh',
  'Baner',
  'Bavdhan',
  'Bibwewadi',
  'Camp',
  'Deccan',
  'Hadapsar',
  'Hinjewadi',
  'Kalyani Nagar',
  'Karve Nagar',
  'Kharadi',
  'Kondhwa',
  'Kothrud',
  'Laxmi Road',
  'Magarpatta',
  'Model Colony',
  'NIBM Road',
  'Nigdi',
  'Pashan',
  'Pimple Saudagar',
  'Ravet',
  'SB Road',
  'Shivaji Nagar',
  'Sinhagad Road',
  'Swargate',
  'Undri',
  'Viman Nagar',
  'Wagholi',
  'Wakad',
  'Yerwada',
];

/**
 * Check if a coordinate pair falls inside the defined Pune bounding box.
 */
export function isInPuneRegion(lat: number, lng: number): boolean {
  return (
    lat >= PUNE_BOUNDS.minLat &&
    lat <= PUNE_BOUNDS.maxLat &&
    lng >= PUNE_BOUNDS.minLng &&
    lng <= PUNE_BOUNDS.maxLng
  );
}

/**
 * Get a human-readable locality name from coordinates using reverse lookup.
 * This uses reverse-geocoding via a free Nominatim (OSM) endpoint for demo purposes.
 * Falls back to "Pune" if the API fails or returns no result.
 *
 * NOTE: In production, replace with your own geocoding service.
 */
export async function reverseGeocode(
  lat: number,
  lng: number,
): Promise<{ locality: string; fullAddress: string }> {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`;
    const res = await fetch(url, {
      headers: { 'Accept-Language': 'en' },
    });
    if (!res.ok) throw new Error('Geocoding failed');
    const data = await res.json();

    const address = data.address ?? {};
    const locality =
      address.suburb ??
      address.neighbourhood ??
      address.town ??
      address.village ??
      address.city_district ??
      address.county ??
      'Pune';

    const fullAddress = data.display_name ?? `${locality}, Pune`;

    return { locality, fullAddress };
  } catch {
    return { locality: 'Pune', fullAddress: 'Pune, Maharashtra' };
  }
}

/**
 * Match a user-typed string against the Pune neighborhoods list.
 * Returns filtered suggestions that contain the query (case-insensitive).
 */
export function searchNeighborhoods(query: string): string[] {
  if (!query || query.trim().length === 0) return PUNE_NEIGHBORHOODS;
  const q = query.toLowerCase().trim();
  return PUNE_NEIGHBORHOODS.filter((n) => n.toLowerCase().includes(q));
}