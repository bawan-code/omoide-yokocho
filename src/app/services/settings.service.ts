import { Injectable, signal } from '@angular/core';
import { Preferences } from '@capacitor/preferences';

const USERNAME_KEY = 'username';
const VIBRATION_KEY = 'vibration';
const NOTIFICATIONS_KEY = 'notifications';
const DARK_MODE_KEY = 'darkMode';
const COMPASS_DETAILS_KEY = 'compassDetails';

/** App settings, stored locally on the device with Capacitor Preferences. */
@Injectable({ providedIn: 'root' })
export class SettingsService {
  private readonly _username = signal('');
  private readonly _vibration = signal(true);
  private readonly _notifications = signal(true);
  private readonly _darkMode = signal(false);
  private readonly _compassDetails = signal(false);

  /** Simulated login: decides which notes are loaded. Empty until the user sets one. */
  readonly username = this._username.asReadonly();
  /** Vibrate stronger the closer a note is. On by default. */
  readonly vibration = this._vibration.asReadonly();
  /** Notify when passing a note. On by default. */
  readonly notifications = this._notifications.asReadonly();
  /** Manual dark mode, independent of the system setting. Off by default. */
  readonly darkMode = this._darkMode.asReadonly();
  /** Show coordinates, viewing direction and the distance scale on the compass. Off by default. */
  readonly compassDetails = this._compassDetails.asReadonly();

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

  async setDarkMode(enabled: boolean): Promise<void> {
    this._darkMode.set(enabled);
    await Preferences.set({ key: DARK_MODE_KEY, value: String(enabled) });
  }

  async setCompassDetails(enabled: boolean): Promise<void> {
    this._compassDetails.set(enabled);
    await Preferences.set({ key: COMPASS_DETAILS_KEY, value: String(enabled) });
  }

  private async load(): Promise<void> {
    const [username, vibration, notifications, darkMode, compassDetails] = await Promise.all([
      Preferences.get({ key: USERNAME_KEY }),
      Preferences.get({ key: VIBRATION_KEY }),
      Preferences.get({ key: NOTIFICATIONS_KEY }),
      Preferences.get({ key: DARK_MODE_KEY }),
      Preferences.get({ key: COMPASS_DETAILS_KEY }),
    ]);
    this._username.set(username.value ?? '');
    // Not stored yet → keep the default (on)
    if (vibration.value !== null) this._vibration.set(vibration.value === 'true');
    if (notifications.value !== null) this._notifications.set(notifications.value === 'true');
    this._darkMode.set(darkMode.value === 'true');
    this._compassDetails.set(compassDetails.value === 'true');
  }
}
