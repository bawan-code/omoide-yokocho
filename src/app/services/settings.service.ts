import { Injectable, signal } from '@angular/core';
import { Preferences } from '@capacitor/preferences';

const USERNAME_KEY = 'username';

/** App settings, stored locally on the device with Capacitor Preferences. */
@Injectable({ providedIn: 'root' })
export class SettingsService {
  private readonly _username = signal('');
  /** Simulated login: decides which notes are loaded. Empty until the user sets one. */
  readonly username = this._username.asReadonly();

  /** Resolves once the stored settings have been read. */
  readonly ready: Promise<void> = this.load();

  async setUsername(name: string): Promise<void> {
    const username = name.trim();
    this._username.set(username);
    await Preferences.set({ key: USERNAME_KEY, value: username });
  }

  private async load(): Promise<void> {
    const { value } = await Preferences.get({ key: USERNAME_KEY });
    this._username.set(value ?? '');
  }
}
