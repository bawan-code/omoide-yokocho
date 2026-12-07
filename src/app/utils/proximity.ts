import { COMPASS_RANGE_M, UNLOCK_RADIUS_M } from './geo';

export type VibrationStrength = 'light' | 'medium' | 'heavy';

export interface VibrationPattern {
  /** Pause between two vibration pulses in milliseconds. */
  intervalMs: number;
  /** Strength of one pulse. */
  strength: VibrationStrength;
  /** 0 = far away (edge of the compass), 1 = almost there. Used for the bar on the compass. */
  intensity: number;
}

const FASTEST_INTERVAL_MS = 400;
const SLOWEST_INTERVAL_MS = 3000;

/** A note counts as "left" again only this far outside the unlock radius (GPS jumps a few metres). */
export const LEAVE_MARGIN_M = 10;

/**
 * How the phone vibrates at a given distance to the nearest locked note:
 * the closer, the more often and the stronger.
 * No vibration on site (≤ 25 m, the note is open) or outside the compass range (> 500 m).
 */
export function vibrationFor(distance: number | null): VibrationPattern | null {
  if (distance === null || distance <= UNLOCK_RADIUS_M || distance > COMPASS_RANGE_M) return null;
  // 0 at the unlock radius, 1 at the edge of the compass
  const far = (distance - UNLOCK_RADIUS_M) / (COMPASS_RANGE_M - UNLOCK_RADIUS_M);
  const intensity = 1 - far;
  return {
    intervalMs: Math.round(FASTEST_INTERVAL_MS + far * (SLOWEST_INTERVAL_MS - FASTEST_INTERVAL_MS)),
    strength: intensity > 2 / 3 ? 'heavy' : intensity > 1 / 3 ? 'medium' : 'light',
    intensity,
  };
}

/** Local notifications need a 32-bit integer id; derive a stable one from the note's UUID. */
export function notificationIdFor(noteId: string): number {
  let hash = 0;
  for (const char of noteId) hash = (Math.imul(hash, 31) + char.charCodeAt(0)) | 0;
  return Math.abs(hash) % 2_147_483_647;
}
