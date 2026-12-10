import type { AnimationCallbackEvent } from '@angular/core';
import { Component, computed, input, linkedSignal, output } from '@angular/core';

import type { LocatedNote } from '../../services/notes-store.service';
import { COMPASS_HIDE_M, COMPASS_RANGE_M, formatDistance, UNLOCK_RADIUS_M } from '../../utils/geo';

/** Centre and radius of the dial in SVG units (viewBox 0 0 300 300). */
const CENTER = 150;
const RADIUS = 128;
/**
 * Half width of the lantern body in the centre. The lantern body is the unlock zone:
 * notes within UNLOCK_RADIUS_M are "consumed" by the lantern (no dot, the lantern shows the count).
 */
const LANTERN_RADIUS = 34;
/** The lantern is drawn in the 1024 × 1024 box of the app icon (body: centre 512/520, half width 236). */
const LANTERN_SCALE = LANTERN_RADIUS / 236;

interface CompassDot {
  id: string;
  title: string;
  x: number;
  y: number;
  label: string;
  /** Way to the lantern in the centre (CSS translate), used by the consume/release animation. */
  toCenterX: string;
  toCenterY: string;
  /** The note was in the lantern before and is now leaving it again (release animation). */
  released: boolean;
  /** Further away than the compass range (but within COMPASS_HIDE_M), drawn on the edge. */
  outOfRange: boolean;
}

interface Star {
  x: number;
  y: number;
  r: number;
  /** Start of the twinkle animation in seconds, so the stars do not blink together. */
  delay: number;
}

interface Tick {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  major: boolean;
}

/**
 * Distance → radius on the dial.
 * 0–25 m lies inside the lantern, 25–500 m between the lantern and the ring
 * (square root, so close notes are spread out more).
 */
function radiusFor(distance: number): number {
  if (distance <= UNLOCK_RADIUS_M) return (LANTERN_RADIUS * distance) / UNLOCK_RADIUS_M;
  const outside = Math.min(distance, COMPASS_RANGE_M) - UNLOCK_RADIUS_M;
  return LANTERN_RADIUS + (RADIUS - LANTERN_RADIUS) * Math.sqrt(outside / (COMPASS_RANGE_M - UNLOCK_RADIUS_M));
}

/** Point on the dial for an angle (0° = up) and a radius. */
function pointAt(degrees: number, radius: number): { x: number; y: number } {
  const radians = (degrees * Math.PI) / 180;
  return { x: CENTER + radius * Math.sin(radians), y: CENTER - radius * Math.cos(radians) };
}

/** Fixed pseudo-random stars (same sky on every start), kept away from the lantern. */
function createStars(count: number): Star[] {
  let seed = 7;
  const random = (): number => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const stars: Star[] = [];
  while (stars.length < count) {
    const angle = random() * 360;
    const radius = 58 + random() * (RADIUS - 64);
    stars.push({ ...pointAt(angle, radius), r: 0.4 + random() * 0.9, delay: random() * 4 });
  }
  return stars;
}

/**
 * Compass dial with the notes as floating lights on a night sky.
 * In the centre is the lantern of the app icon: its body is the unlock zone and its needle points north.
 * The dial turns with the viewing direction, so a light at the top lies straight ahead.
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
  /** Show the distance scale below the dial ("Kompass-Details" in the settings). */
  readonly showLegend = input(true);
  /** Emits the id of a tapped note. */
  readonly noteSelected = output<string>();

  protected readonly center = CENTER;
  protected readonly radius = RADIUS;
  protected readonly lanternTransform = `translate(${CENTER} ${CENTER}) scale(${LANTERN_SCALE}) translate(-512 -520)`;
  protected readonly ribs = [-150, -90, -30, 30, 90, 150].map((dy) => {
    const half = Math.sqrt(1 - (dy / 250) ** 2) * 228;
    return `M${512 - half} ${520 + dy} Q512 ${520 + dy + 26} ${512 + half} ${520 + dy}`;
  });
  protected readonly stars = createStars(46);
  protected readonly midRadius = radiusFor(COMPASS_RANGE_M / 4);
  protected readonly midLabel = formatDistance(COMPASS_RANGE_M / 4);
  protected readonly unlockLabel = formatDistance(UNLOCK_RADIUS_M);
  protected readonly rangeLabel = formatDistance(COMPASS_RANGE_M);
  protected readonly hideLabel = `${COMPASS_HIDE_M / 1000} km`;

  /**
   * Directions in Japanese (北 N, 東 O, 南 S, 西 W) with the German letter below.
   * Like on a real compass dial, each label is turned towards the centre (rotation = its angle)
   * and turns together with the dial.
   */
  protected readonly cardinals = [
    { label: 'N', kanji: '北', angle: 0, north: true },
    { label: 'O', kanji: '東', angle: 90, north: false },
    { label: 'S', kanji: '南', angle: 180, north: false },
    { label: 'W', kanji: '西', angle: 270, north: false },
  ].map((cardinal) => {
    const { x, y } = pointAt(cardinal.angle, RADIUS - 24);
    return { ...cardinal, transform: `translate(${x} ${y}) rotate(${cardinal.angle})` };
  });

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
  /** Notes the user is at, closest first. They are inside the lantern. */
  protected readonly unlockedNotes = computed(() =>
    this.notes()
      .filter((item) => item.unlocked)
      .sort((a, b) => a.distance! - b.distance!),
  );

  /** Ids in the lantern now and at the previous position update, to see which notes just left it. */
  private readonly lanternIds = linkedSignal<Set<string>, { now: Set<string>; before: Set<string> }>({
    source: () => new Set(this.unlockedNotes().map((item) => item.note.id)),
    computation: (now, previous) => ({ now, before: previous?.value.now ?? new Set() }),
  });

  /**
   * A dot is removed: if its note is now in the lantern, it flies into it first ("consumed").
   * Otherwise (further than 1 km, deleted) it simply disappears.
   */
  protected onDotLeave(event: AnimationCallbackEvent, id: string): void {
    const element = event.target as Element;
    if (!this.lanternIds().now.has(id)) {
      event.animationComplete();
      return;
    }
    let done = false;
    const finish = (): void => {
      if (done) return;
      done = true;
      event.animationComplete();
    };
    element.addEventListener('animationend', (e) => e.target === element && finish());
    element.classList.add('consumed');
    // Fallback if no animation runs (e.g. reduced motion)
    setTimeout(finish, 1200);
  }

  /** Tapping the lit lantern opens the closest unlocked note. */
  protected openLitNote(): void {
    const item = this.unlockedNotes()[0];
    if (item) this.noteSelected.emit(item.note.id);
  }

  protected readonly dots = computed<CompassDot[]>(() => {
    const before = this.lanternIds().before;
    return (
      this.notes()
        // Unknown position, further than 1 km or consumed by the lantern: no dot
        .filter(
          (item) =>
            item.distance !== null && item.bearing !== null && item.distance <= COMPASS_HIDE_M && !item.unlocked,
        )
        .map((item) => {
          const { x, y } = pointAt(item.bearing!, radiusFor(item.distance!));
          return {
            id: item.note.id,
            title: item.note.title,
            x,
            y,
            label: formatDistance(item.distance!),
            toCenterX: `${CENTER - x}px`,
            toCenterY: `${CENTER - y}px`,
            released: before.has(item.note.id),
            outOfRange: item.distance! > COMPASS_RANGE_M,
          };
        })
    );
  });
}
