import { inject, Injectable, NgZone } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { NavController } from '@ionic/angular';

import type { Note } from '../models/note.model';
import { notificationIdFor } from '../utils/proximity';

/** Local notifications (Capacitor Local Notifications), shown when passing a note. */
@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly nav = inject(NavController);
  private readonly zone = inject(NgZone);
  private started = false;

  /** Opens the note when the user taps a notification. Asks for permission on Android/iOS. */
  async start(): Promise<void> {
    if (this.started) return;
    this.started = true;
    try {
      await LocalNotifications.addListener('localNotificationActionPerformed', ({ notification }) => {
        const noteId = (notification.extra as { noteId?: string } | undefined)?.noteId;
        if (noteId) this.zone.run(() => void this.nav.navigateForward(['/note', noteId]));
      });
      // In the browser the permission prompt needs a user action, see requestPermission()
      if (Capacitor.isNativePlatform()) await this.requestPermission();
    } catch {
      // Notifications are not available (e.g. unit tests or an old browser)
    }
  }

  /** Asks for permission if not decided yet. Returns whether notifications may be shown. */
  async requestPermission(): Promise<boolean> {
    try {
      let { display } = await LocalNotifications.checkPermissions();
      if (display === 'prompt' || display === 'prompt-with-rationale') {
        ({ display } = await LocalNotifications.requestPermissions());
      }
      return display === 'granted';
    } catch {
      return false;
    }
  }

  /**
   * Current permission without asking: `granted`, `denied` (blocked in the system settings)
   * or `prompt` (not decided yet, or unknown).
   */
  async permissionState(): Promise<'granted' | 'denied' | 'prompt'> {
    try {
      const { display } = await LocalNotifications.checkPermissions();
      return display === 'granted' ? 'granted' : display === 'denied' ? 'denied' : 'prompt';
    } catch {
      return 'prompt';
    }
  }

  /** Shows "Du bist an einem besonderen Ort" for a note. */
  async notifyNearby(note: Note): Promise<void> {
    try {
      const { display } = await LocalNotifications.checkPermissions();
      if (display !== 'granted') return;
      await LocalNotifications.schedule({
        notifications: [
          {
            id: notificationIdFor(note.id),
            title: 'Du bist an einem besonderen Ort',
            body: `Hier hast du «${note.title}» hinterlassen. Tippe, um die Erinnerung zu öffnen.`,
            extra: { noteId: note.id },
          },
        ],
      });
    } catch {
      // Ignore: a missing notification must not break the app
    }
  }
}
