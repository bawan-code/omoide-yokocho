import type { AnimationCallbackEvent, ElementRef } from '@angular/core';
import { Component, computed, input, linkedSignal, output, signal, viewChild } from '@angular/core';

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
  /** Position of the distance label relative to the dot, `null` if it would overlap something. */
  labelOffset: { x: number; y: number } | null;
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

/** Distance between the centre of a dot and the centre of its label. */
const LABEL_OFFSET = 19;
/** Space taken by a label and a dot (as circles), used to avoid overlaps. */
const LABEL_SIZE = 14;
const DOT_SIZE = 7;

/** Distance of the direction signs (北 東 南 西) from the centre. */
const CARDINAL_RADIUS = RADIUS - 24;

/**
 * Places the distance labels so that they do not cover the lantern, the direction signs,
 * other dots or other labels. Each label tries: outwards from its dot (inwards near the edge),
 * the other way, then to either side. Closer notes are placed first; a label that fits nowhere
 * is hidden (the distance is still read out by screen readers).
 */
function placeLabels(dots: { x: number; y: number }[]): ({ x: number; y: number } | null)[] {
  const cardinals = [0, 90, 180, 270].map((angle) => ({ ...pointAt(angle, CARDINAL_RADIUS), size: 11 }));
  const taken: { x: number; y: number; size: number }[] = [
    ...cardinals,
    ...dots.map((dot) => ({ ...dot, size: DOT_SIZE })),
  ];
  return dots.map((dot) => {
    const dx = dot.x - CENTER;
    const dy = dot.y - CENTER;
    const r = Math.hypot(dx, dy) || 1;
    const out = { x: (dx / r) * LABEL_OFFSET, y: (dy / r) * LABEL_OFFSET };
    const inward = { x: -out.x, y: -out.y };
    const left = { x: -out.y, y: out.x };
    const right = { x: out.y, y: -out.x };
    const nearEdge = r + LABEL_OFFSET > RADIUS - 6;
    for (const offset of nearEdge ? [inward, left, right] : [out, inward, left, right]) {
      const label = { x: dot.x + offset.x, y: dot.y + offset.y };
      const fromCenter = Math.hypot(label.x - CENTER, label.y - CENTER);
      const fits =
        fromCenter > LANTERN_RADIUS + 26 &&
        fromCenter < RADIUS - 8 &&
        taken.every(
          (other) =>
            (other.x === dot.x && other.y === dot.y) ||
            Math.hypot(label.x - other.x, label.y - other.y) > LABEL_SIZE + other.size,
        );
      if (fits) {
        taken.push({ ...label, size: LABEL_SIZE });
        return offset;
      }
    }
    return null;
  });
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
  /** A memory that was just left and is still on its way into the lantern: not counted yet. */
  readonly arrivingId = input<string | null>(null);
  /** The light of a new memory has reached the lantern. */
  readonly arrived = output<void>();

  private readonly svg = viewChild.required<ElementRef<SVGSVGElement>>('svg');
  /** Start of the flying light relative to the centre (SVG units), `null` while nothing flies. */
  protected readonly arrivalStart = signal<{ x: string; y: string } | null>(null);
  /** Short flare of the lantern when a light arrives. */
  protected readonly flare = signal(false);

  protected readonly center = CENTER;
  protected readonly radius = RADIUS;
  protected readonly lanternTransform = `translate(${CENTER} ${CENTER}) scale(${LANTERN_SCALE}) translate(-512 -520)`;
  /**
   * Lantern (chōchin) in the 1024 box of the app icon: barrel-shaped paper body between two lacquer rings.
   * Body: centre 512/520, half width 236 (= unlock zone), from y 282 to 758.
   */
  protected readonly lanternBody =
    'M394 282 C300 300 276 400 276 520 C276 640 300 740 394 758 Q512 770 630 758 ' +
    'C724 740 748 640 748 520 C748 400 724 300 630 282 Q512 270 394 282 Z';
  /** Bamboo hoops: seen slightly from above, each hoop is the front half of a flat ellipse. */
  protected readonly ribs = [-195, -130, -65, 0, 65, 130, 195].map((dy) => {
    const half = 240 * Math.sqrt(Math.max(0, 1 - (dy / 265) ** 2));
    const y = 520 + dy;
    return `M${512 - half} ${y} A${half} ${half * 0.12} 0 0 0 ${512 + half} ${y}`;
  });
  /** Faint vertical seams between the paper panels. */
  protected readonly seams = [-0.62, -0.22, 0.22, 0.62].map((k) => `M512 276 Q${512 + 2 * k * 236} 520 512 764`);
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
    const { x, y } = pointAt(cardinal.angle, CARDINAL_RADIUS);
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
  /** Notes the user is at, closest first. They are inside the lantern (an arriving one only once it is there). */
  protected readonly unlockedNotes = computed(() =>
    this.notes()
      .filter((item) => item.unlocked && item.note.id !== this.arrivingId())
      .sort((a, b) => a.distance! - b.distance!),
  );

  /**
   * Lets the light of a new memory fly from a point on the screen (the + button) into the lantern.
   * Emits `arrived` when it is there; without animations (reduced motion) right away.
   */
  playArrival(from: { x: number; y: number }): void {
    const svg = this.svg().nativeElement;
    const matrix = svg.getScreenCTM?.();
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!matrix || reducedMotion) {
      this.land();
      return;
    }
    const point = new DOMPoint(from.x, from.y).matrixTransform(matrix.inverse());
    this.arrivalStart.set({ x: `${point.x - CENTER}px`, y: `${point.y - CENTER}px` });
  }

  /** The flying light has reached the lantern (end of its animation). */
  protected land(): void {
    this.arrivalStart.set(null);
    this.flare.set(true);
    this.arrived.emit();
    setTimeout(() => this.flare.set(false), 900);
  }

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
    const visible = this.notes()
      // Unknown position, further than 1 km or consumed by the lantern: no dot
      .filter(
        (item) => item.distance !== null && item.bearing !== null && item.distance <= COMPASS_HIDE_M && !item.unlocked,
      )
      // Closest first: their labels are placed first
      .sort((a, b) => a.distance! - b.distance!);
    const points = visible.map((item) => pointAt(item.bearing!, radiusFor(item.distance!)));
    const labels = placeLabels(points);
    return visible.map((item, i) => {
      const { x, y } = points[i];
      return {
        id: item.note.id,
        title: item.note.title,
        x,
        y,
        label: formatDistance(item.distance!),
        labelOffset: labels[i],
        toCenterX: `${CENTER - x}px`,
        toCenterY: `${CENTER - y}px`,
        released: before.has(item.note.id),
        outOfRange: item.distance! > COMPASS_RANGE_M,
      };
    });
  });
}
