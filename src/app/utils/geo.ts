/** A point on the earth in decimal degrees. */
export interface LatLng {
  latitude: number;
  longitude: number;
}

/** A note can only be opened within this distance (GPS is often 5–20 m inaccurate). */
export const UNLOCK_RADIUS_M = 25;

/**
 * A position is precise enough to leave a memory if it is accurate to this many metres.
 * With a worse fix the memory could end up so far off that it cannot be opened at the real place later.
 */
export const GOOD_ACCURACY_M = 20;

/** Notes further away than this are drawn on the outer edge of the compass. */
export const COMPASS_RANGE_M = 500;

/** Notes further away than this are not shown on the compass at all. */
export const COMPASS_HIDE_M = 1000;

const EARTH_RADIUS_M = 6_371_000;
const toRadians = (degrees: number): number => (degrees * Math.PI) / 180;
const toDegrees = (radians: number): number => (radians * 180) / Math.PI;

/** Brings any angle into the range 0 ≤ angle < 360. */
export function normalizeDegrees(degrees: number): number {
  return ((degrees % 360) + 360) % 360;
}

/** Distance between two points in metres (Haversine formula). */
export function distanceMeters(from: LatLng, to: LatLng): number {
  const lat1 = toRadians(from.latitude);
  const lat2 = toRadians(to.latitude);
  const dLat = toRadians(to.latitude - from.latitude);
  const dLon = toRadians(to.longitude - from.longitude);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(h));
}

/** Initial bearing from one point to another: 0° = north, 90° = east, 180° = south, 270° = west. */
export function bearingDegrees(from: LatLng, to: LatLng): number {
  const lat1 = toRadians(from.latitude);
  const lat2 = toRadians(to.latitude);
  const dLon = toRadians(to.longitude - from.longitude);
  const y = Math.sin(dLon) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
  return normalizeDegrees(toDegrees(Math.atan2(y, x)));
}

/** Readable distance: "18 m", "450 m", "1.2 km", "96 km". */
export function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)} m`;
  const km = meters / 1000;
  return km < 10 ? `${km.toFixed(1)} km` : `${Math.round(km)} km`;
}

const DIRECTIONS = ['N', 'NO', 'O', 'SO', 'S', 'SW', 'W', 'NW'];

/** German compass direction for an angle, e.g. 30° → "NO". */
export function compassDirection(degrees: number): string {
  return DIRECTIONS[Math.round(normalizeDegrees(degrees) / 45) % DIRECTIONS.length];
}

/** Smallest signed difference between two angles (-180 < result ≤ 180), e.g. 350° → 10° = +20°. */
export function angleDifference(from: number, to: number): number {
  const difference = normalizeDegrees(to - from);
  return difference > 180 ? difference - 360 : difference;
}
