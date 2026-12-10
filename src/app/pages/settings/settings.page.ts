import { Component, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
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
import { asValidator, USERNAME_MAX_LENGTH, validateUsername } from '../../utils/validation';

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
    ReactiveFormsModule,
  ],
})
export class SettingsPage {
  protected readonly settings = inject(SettingsService);
  private readonly notifications = inject(NotificationService);
  private readonly toast = inject(ToastController);

  protected readonly usernameMaxLength = USERNAME_MAX_LENGTH;
  /** Username field with its rules (utils/validation.ts). Ionic shows the error once the field was left. */
  readonly username = new FormControl('', {
    nonNullable: true,
    validators: asValidator(validateUsername),
  });

  constructor() {
    // Fill in the stored name once it has been read
    void this.settings.ready.then(() => this.username.setValue(this.settings.username()));
  }

  /** Error text under the field. An invalid name is not saved, the previous one stays. */
  protected usernameError(): string | undefined {
    const error = this.username.getError('invalid') as string | undefined;
    const saved = this.settings.username();
    return error && saved ? `${error} Gespeichert bleibt «${saved}».` : error;
  }

  /** Saves the username when the input loses focus (ionChange), not on every keystroke. */
  async saveUsername(): Promise<void> {
    this.username.markAsTouched();
    const username = this.username.value.trim();
    if (this.username.invalid || username === this.settings.username()) return;
    await this.settings.setUsername(username);
    await this.showToast(`Angemeldet als «${username}»`);
  }

  async setDarkMode(enabled: boolean): Promise<void> {
    await this.settings.setDarkMode(enabled);
  }

  async setCompassDetails(enabled: boolean): Promise<void> {
    await this.settings.setCompassDetails(enabled);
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
