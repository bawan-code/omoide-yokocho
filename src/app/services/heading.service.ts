import { Injectable, signal } from '@angular/core';

import { angleDifference, normalizeDegrees } from '../utils/geo';

/** iOS Safari adds the compass heading directly and needs a permission request. */
interface IOSDeviceOrientationEvent extends DeviceOrientationEvent {
  webkitCompassHeading?: number;
}
interface IOSDeviceOrientationEventStatic {
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

/** How much a new reading moves the shown heading (0..1). Smaller = smoother but slower. */
const SMOOTHING = 0.25;

/**
 * Viewing direction of the phone in degrees (0 = north, clockwise).
 *
 * Uses the `deviceorientationabsolute` event: the operating system combines the
 * magnetometer (compass) and the accelerometer (tilt) into an orientation relative to north.
 * Without such sensors (desktop browser) north stays at the top.
 */
@Injectable({ providedIn: 'root' })
export class HeadingService {
  private readonly _heading = signal(0);
  private readonly _available = signal(false);
  private readonly _needsPermission = signal(false);

  /** Smoothed heading in degrees. */
  readonly heading = this._heading.asReadonly();
  /** `true` once the device has delivered a compass reading. */
  readonly available = this._available.asReadonly();
  /**
   * `true` if the browser requires a tap to allow motion sensors (iOS, newer Chrome versions)
   * and no reading has arrived yet.
   */
  readonly needsPermission = this._needsPermission.asReadonly();

  private started = false;

  start(): void {
    if (this.started || typeof window === 'undefined') return;
    this.started = true;
    // Android / Chrome: orientation relative to north
    window.addEventListener('deviceorientationabsolute', this.onOrientation);
    // iOS (webkitCompassHeading) and browsers that only send absolute values in this event
    window.addEventListener('deviceorientation', this.onOrientation);
    const orientationEvent = window.DeviceOrientationEvent as unknown as IOSDeviceOrientationEventStatic | undefined;
    this._needsPermission.set(typeof orientationEvent?.requestPermission === 'function');
  }

  /** Must be called from a tap on iOS before the compass works. */
  async requestPermission(): Promise<void> {
    const orientationEvent = window.DeviceOrientationEvent as unknown as IOSDeviceOrientationEventStatic;
    const result = await orientationEvent.requestPermission?.();
    if (result === 'granted') this._needsPermission.set(false);
  }

  private readonly onOrientation = (event: Event): void => {
    const heading = this.readHeading(event as IOSDeviceOrientationEvent);
    if (heading === null) return;
    if (!this._available()) {
      // Readings arrive, so no permission request is needed (anymore)
      this._needsPermission.set(false);
      this._available.set(true);
      this._heading.set(heading);
      return;
    }
    // Move part of the way along the shortest arc, so 359° → 1° does not spin around
    const current = this._heading();
    this._heading.set(normalizeDegrees(current + angleDifference(current, heading) * SMOOTHING));
  };

  private readHeading(event: IOSDeviceOrientationEvent): number | null {
    if (typeof event.webkitCompassHeading === 'number') return event.webkitCompassHeading;
    const isAbsolute = event.type === 'deviceorientationabsolute' || event.absolute;
    if (!isAbsolute || event.alpha === null) return null;
    // alpha grows counter-clockwise; correct for a rotated screen (landscape)
    const screenAngle = window.screen?.orientation?.angle ?? 0;
    return normalizeDegrees(360 - event.alpha + screenAngle);
  }
}
