import { computed, effect, inject, Injectable, signal, untracked } from '@angular/core';
import { App } from '@capacitor/app';
import { Haptics, ImpactStyle } from '@capacitor/haptics';

import { UNLOCK_RADIUS_M } from '../utils/geo';
import type { VibrationStrength } from '../utils/proximity';
import { LEAVE_MARGIN_M, vibrationFor } from '../utils/proximity';

import { NotesStore } from './notes-store.service';
import type { LocatedNote } from './notes-store.service';
import { NotificationService } from './notification.service';
import { SettingsService } from './settings.service';

const IMPACT_STYLES: Record<VibrationStrength, ImpactStyle> = {
  light: ImpactStyle.Light,
  medium: ImpactStyle.Medium,
  heavy: ImpactStyle.Heavy,
};

/** How often to check again while nothing should vibrate. */
const IDLE_CHECK_MS = 1000;
/** A note created this recently is not announced: the user is standing right there. */
const JUST_CREATED_MS = 2 * 60 * 1000;

/**
 * Reacts to the distance to the notes while the app is in the foreground:
 * - vibrates stronger and more often the closer the nearest locked note is
 * - shows a notification once when the user reaches a note
 */
@Injectable({ providedIn: 'root' })
export class ProximityService {
  private readonly store = inject(NotesStore);
  private readonly settings = inject(SettingsService);
  private readonly notifications = inject(NotificationService);

  private readonly active = signal(true);
  /** Notes the user has been notified about and not left yet. */
  private readonly notified = new Set<string>();
  private timer: ReturnType<typeof setTimeout> | null = null;
  private started = false;

  /** Current vibration pattern towards the nearest note, `null` if nothing vibrates. */
  readonly vibration = computed(() =>
    this.settings.vibration() ? vibrationFor(this.store.nearest()?.distance ?? null) : null,
  );

  constructor() {
    effect(() => {
      const located = this.store.located();
      untracked(() => void this.checkArrivals(located));
    });
  }

  async start(): Promise<void> {
    if (this.started) return;
    this.started = true;
    try {
      await App.addListener('appStateChange', ({ isActive }) => this.active.set(isActive));
    } catch {
      // App state events are not available everywhere; stay active then
    }
    this.tick();
  }

  /** Notifies once per note when the user arrives and forgets it again after leaving. */
  async checkArrivals(located: LocatedNote[]): Promise<void> {
    for (const { note, distance } of located) {
      if (distance === null) continue;
      if (distance > UNLOCK_RADIUS_M + LEAVE_MARGIN_M) {
        this.notified.delete(note.id);
      } else if (distance <= UNLOCK_RADIUS_M && !this.notified.has(note.id)) {
        this.notified.add(note.id);
        const justCreated = Date.now() - new Date(note.created_at).getTime() < JUST_CREATED_MS;
        if (this.settings.notifications() && this.active() && !justCreated) {
          await this.notifications.notifyNearby(note);
        }
      }
    }
  }

  /**
   * Plays how it feels to walk towards a memory: slow, light pulses that get faster and stronger
   * (settings: "Vibration testen").
   */
  async demo(): Promise<void> {
    const steps: { strength: VibrationStrength; pauseMs: number }[] = [
      { strength: 'light', pauseMs: 900 },
      { strength: 'light', pauseMs: 700 },
      { strength: 'medium', pauseMs: 550 },
      { strength: 'medium', pauseMs: 400 },
      { strength: 'heavy', pauseMs: 300 },
      { strength: 'heavy', pauseMs: 0 },
    ];
    for (const { strength, pauseMs } of steps) {
      await this.pulse(strength);
      if (pauseMs) await new Promise((resolve) => setTimeout(resolve, pauseMs));
    }
  }

  /** Vibration loop: one pulse, then wait for the interval that belongs to the current distance. */
  private tick(): void {
    const pattern = this.active() ? this.vibration() : null;
    if (pattern) void this.pulse(pattern.strength);
    this.timer = setTimeout(() => this.tick(), pattern?.intervalMs ?? IDLE_CHECK_MS);
  }

  private async pulse(strength: VibrationStrength): Promise<void> {
    try {
      await Haptics.impact({ style: IMPACT_STYLES[strength] });
    } catch {
      // No vibration motor (desktop) or not allowed by the browser
    }
  }
}
