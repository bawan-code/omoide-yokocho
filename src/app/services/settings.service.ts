import { Injectable, signal } from '@angular/core';
import { Preferences } from '@capacitor/preferences';

const USERNAME_KEY = 'username';
const VIBRATION_KEY = 'vibration';
const NOTIFICATIONS_KEY = 'notifications';

/** App settings, stored locally on the device with Capacitor Preferences. */
@Injectable({ providedIn: 'root' })
export class SettingsService {
  private readonly _username = signal('');
  private readonly _vibration = signal(true);
  private readonly _notifications = signal(true);

  /** Simulated login: decides which notes are loaded. Empty until the user sets one. */
  readonly username = this._username.asReadonly();
  /** Vibrate stronger the closer a note is. On by default. */
  readonly vibration = this._vibration.asReadonly();
  /** Notify when passing a note. On by default. */
  readonly notifications = this._notifications.asReadonly();

  /** Resolves once the stored settings have been read. */
  readonly ready: Promise<void> = this.load();

  async setUsername(name: string): Promise<void> {
    const username = name.trim();
    this._username.set(username);
    await Preferences.set({ key: USERNAME_KEY, value: username });
  }

  async setVibration(enabled: boolean): Promise<void> {
    this._vibration.set(enabled);
    await Preferences.set({ key: VIBRATION_KEY, value: String(enabled) });
  }

  async setNotifications(enabled: boolean): Promise<void> {
    this._notifications.set(enabled);
    await Preferences.set({ key: NOTIFICATIONS_KEY, value: String(enabled) });
  }

  private async load(): Promise<void> {
    const [username, vibration, notifications] = await Promise.all([
      Preferences.get({ key: USERNAME_KEY }),
      Preferences.get({ key: VIBRATION_KEY }),
      Preferences.get({ key: NOTIFICATIONS_KEY }),
    ]);
    this._username.set(username.value ?? '');
    // Not stored yet → keep the default (on)
    if (vibration.value !== null) this._vibration.set(vibration.value === 'true');
    if (notifications.value !== null) this._notifications.set(notifications.value === 'true');
  }
}
