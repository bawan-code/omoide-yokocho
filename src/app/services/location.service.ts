import { Injectable, signal } from '@angular/core';
import { App } from '@capacitor/app';
import { Geolocation } from '@capacitor/geolocation';
import type { Position } from '@capacitor/geolocation';

import { errorMessage } from '../utils/error-message';

export interface GeoPosition {
  latitude: number;
  longitude: number;
  /** Accuracy radius in metres. */
  accuracy: number;
}

/** A watched position younger than this is good enough to save a new note. */
const MAX_POSITION_AGE_MS = 10_000;

/**
 * Options for following the user while walking.
 * - interval / minimumUpdateInterval (Android): a new position every second. Without them Android uses
 *   `timeout` as the interval, i.e. only one update every 20 s.
 * - maximumAge 0: never reuse an older cached position.
 * - timeout: how long to wait for a fix before reporting an error.
 */
const WATCH_OPTIONS = {
  enableHighAccuracy: true,
  timeout: 20_000,
  maximumAge: 0,
  interval: 1_000,
  minimumUpdateInterval: 1_000,
};

/**
 * Access to the device location (Capacitor Geolocation).
 * Watches the position while the app is in the foreground and pauses in the background.
 */
@Injectable({ providedIn: 'root' })
export class LocationService {
  private readonly _position = signal<GeoPosition | null>(null);
  private readonly _error = signal<string | null>(null);

  /** Latest known position, `null` until the first fix. */
  readonly position = this._position.asReadonly();
  /** Message if the position is not available (no permission, no GPS). */
  readonly error = this._error.asReadonly();

  private watchId: string | null = null;
  private updatedAt = 0;
  private started = false;

  /** Starts watching the position and pauses it while the app is in the background. */
  async start(): Promise<void> {
    if (this.started) return;
    this.started = true;
    try {
      await App.addListener('appStateChange', ({ isActive }) => void (isActive ? this.watch() : this.unwatch()));
    } catch {
      // App state events are not available everywhere (e.g. unit tests); keep watching then.
    }
    await this.watch();
  }

  /** Asks again after an error, e.g. after the user granted the permission in the settings. */
  async retry(): Promise<void> {
    await this.unwatch();
    await this.watch();
  }

  /** Returns a fresh position: the watched one if it is recent, otherwise a new GPS fix. */
  async getCurrentPosition(): Promise<GeoPosition> {
    const watched = this._position();
    if (watched && Date.now() - this.updatedAt < MAX_POSITION_AGE_MS) return watched;
    const position = await Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 15000 });
    this.update(position);
    return this._position()!;
  }

  private async watch(): Promise<void> {
    if (this.watchId) return;
    try {
      this.watchId = await Geolocation.watchPosition(
        WATCH_OPTIONS,
        (position, error) => {
          if (position) this.update(position);
          else if (error) this._error.set(this.describe(error));
        },
      );
    } catch (error) {
      this._error.set(this.describe(error));
    }
  }

  private async unwatch(): Promise<void> {
    if (!this.watchId) return;
    const id = this.watchId;
    this.watchId = null;
    await Geolocation.clearWatch({ id });
  }

  private update({ coords }: Position): void {
    this._position.set({ latitude: coords.latitude, longitude: coords.longitude, accuracy: coords.accuracy });
    this._error.set(null);
    this.updatedAt = Date.now();
  }

  private describe(error: unknown): string {
    const message = errorMessage(error);
    if (/denied|permission/i.test(message)) return 'Standortzugriff wurde nicht erlaubt.';
    if (/not supported|unavailable/i.test(message)) return 'Standort ist auf diesem Gerät nicht verfügbar.';
    return `Standort nicht verfügbar: ${message}`;
  }
}
