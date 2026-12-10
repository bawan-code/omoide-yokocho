import { Component, inject } from '@angular/core';
import {
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonNote,
  IonTitle,
  IonToggle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';

import { NotificationService } from '../../services/notification.service';
import { SettingsService } from '../../services/settings.service';

@Component({
  selector: 'app-settings',
  templateUrl: 'settings.page.html',
  styleUrls: ['settings.page.scss'],
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonList,
    IonListHeader,
    IonItem,
    IonLabel,
    IonInput,
    IonToggle,
    IonNote,
  ],
})
export class SettingsPage {
  protected readonly settings = inject(SettingsService);
  private readonly notifications = inject(NotificationService);
  private readonly toast = inject(ToastController);

  /** Saves the username when the input loses focus (ionChange), not on every keystroke. */
  async saveUsername(value: string | number | null | undefined): Promise<void> {
    const username = String(value ?? '').trim();
    if (username === this.settings.username()) return;
    await this.settings.setUsername(username);
    await this.showToast(username ? `Angemeldet als «${username}»` : 'Benutzername entfernt');
  }

  async setDarkMode(enabled: boolean): Promise<void> {
    await this.settings.setDarkMode(enabled);
  }

  async setVibration(enabled: boolean): Promise<void> {
    await this.settings.setVibration(enabled);
  }

  /** Turning notifications on asks for the permission (needs a tap in the browser). */
  async setNotifications(enabled: boolean): Promise<void> {
    await this.settings.setNotifications(enabled);
    if (enabled && !(await this.notifications.requestPermission())) {
      await this.showToast('Benachrichtigungen sind in den Geräte-Einstellungen blockiert.', 'warning');
    }
  }

  private async showToast(message: string, color?: string): Promise<void> {
    const toast = await this.toast.create({ message, color, duration: 2000, position: 'bottom' });
    await toast.present();
  }
}
