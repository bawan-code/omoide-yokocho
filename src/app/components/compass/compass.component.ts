import { Component, computed, input, output } from '@angular/core';

import type { LocatedNote } from '../../services/notes-store.service';
import { COMPASS_HIDE_M, COMPASS_RANGE_M, formatDistance, UNLOCK_RADIUS_M } from '../../utils/geo';

/** Centre and radius of the dial in SVG units (viewBox 0 0 300 300). */
const CENTER = 150;
const RADIUS = 128;

interface CompassDot {
  id: string;
  title: string;
  x: number;
  y: number;
  label: string;
  unlocked: boolean;
  /** Further away than the compass range (but within COMPASS_HIDE_M), drawn on the edge. */
  outOfRange: boolean;
}

interface Tick {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  major: boolean;
}

/** Distance → radius on the dial. Square root, so close notes are spread out more. */
function radiusFor(distance: number): number {
  return RADIUS * Math.sqrt(Math.min(distance, COMPASS_RANGE_M) / COMPASS_RANGE_M);
}

/** Point on the dial for an angle (0° = up) and a radius. */
function pointAt(degrees: number, radius: number): { x: number; y: number } {
  const radians = (degrees * Math.PI) / 180;
  return { x: CENTER + radius * Math.sin(radians), y: CENTER - radius * Math.cos(radians) };
}

/**
 * Compass dial with the notes as dots.
 * The dial turns with the viewing direction, so a dot at the top lies straight ahead.
 */
@Component({
  selector: 'app-compass-dial',
  templateUrl: 'compass.component.html',
  styleUrls: ['compass.component.scss'],
})
export class CompassComponent {
  /** Notes with distance and direction from the current position. */
  readonly notes = input.required<LocatedNote[]>();
  /** Viewing direction in degrees (0 = north). */
  readonly heading = input(0);
  /** Emits the id of a tapped note. */
  readonly noteSelected = output<string>();

  protected readonly center = CENTER;
  protected readonly radius = RADIUS;
  protected readonly unlockRadius = radiusFor(UNLOCK_RADIUS_M);
  protected readonly midRadius = radiusFor(COMPASS_RANGE_M / 4);
  protected readonly midLabel = formatDistance(COMPASS_RANGE_M / 4);
  protected readonly rangeLabel = formatDistance(COMPASS_RANGE_M);
  protected readonly hideLabel = `${COMPASS_HIDE_M / 1000} km`;

  protected readonly cardinals = [
    { label: 'N', ...pointAt(0, RADIUS - 20), north: true },
    { label: 'O', ...pointAt(90, RADIUS - 20), north: false },
    { label: 'S', ...pointAt(180, RADIUS - 20), north: false },
    { label: 'W', ...pointAt(270, RADIUS - 20), north: false },
  ];

  protected readonly ticks: Tick[] = Array.from({ length: 36 }, (_, i) => {
    const major = i % 9 === 0;
    const outer = pointAt(i * 10, RADIUS);
    const inner = pointAt(i * 10, RADIUS - (major ? 10 : 5));
    return { x1: outer.x, y1: outer.y, x2: inner.x, y2: inner.y, major };
  });

  /** Rotation of the dial: turning right by 30° turns the dial left by 30°. */
  protected readonly dialTransform = computed(() => `rotate(${-this.heading()} ${CENTER} ${CENTER})`);
  /** Keeps text upright while the dial turns. */
  protected readonly uprightRotation = computed(() => this.heading());

  protected readonly dots = computed<CompassDot[]>(() =>
    this.notes()
      // Unknown position or further than 1 km: no dot
      .filter((item) => item.distance !== null && item.bearing !== null && item.distance <= COMPASS_HIDE_M)
      .map((item) => {
        const { x, y } = pointAt(item.bearing!, radiusFor(item.distance!));
        return {
          id: item.note.id,
          title: item.note.title,
          x,
          y,
          label: formatDistance(item.distance!),
          unlocked: item.unlocked,
          outOfRange: item.distance! > COMPASS_RANGE_M,
        };
      }),
  );
}
