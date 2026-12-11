import { Component, computed, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  IonButton,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonSegment,
  IonSegmentButton,
  IonTitle,
  IonToggle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { compass, moon, notifications, playCircleOutline, pulse, sunny } from 'ionicons/icons';

import { environment } from '../../../environments/environment';
import { NotesStore } from '../../services/notes-store.service';
import { NotificationService } from '../../services/notification.service';
import { ProximityService } from '../../services/proximity.service';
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
    IonButton,
    IonIcon,
    IonSegment,
    IonSegmentButton,
    ReactiveFormsModule,
  ],
})
export class SettingsPage {
  protected readonly settings = inject(SettingsService);
  protected readonly store = inject(NotesStore);
  private readonly notifications = inject(NotificationService);
  private readonly proximity = inject(ProximityService);
  private readonly toast = inject(ToastController);

  protected readonly version = environment.version;
  protected readonly usernameMaxLength = USERNAME_MAX_LENGTH;
  /** Username field with its rules (utils/validation.ts). Ionic shows the error once the field was left. */
  readonly username = new FormControl('', {
    nonNullable: true,
    validators: asValidator(validateUsername),
  });
  /** The field to change the user is open ("Wechseln"). Without a user it is always shown. */
  protected readonly changingUser = signal(false);
  /** Initial of the user for the badge on the profile card. */
  protected readonly initial = computed(() => this.settings.username().charAt(0).toUpperCase());
  /** Notifications are switched on in the app but blocked in the system settings. */
  protected readonly notificationsBlocked = signal(false);
  /** The vibration demo is playing. */
  protected readonly testingVibration = signal(false);

  constructor() {
    addIcons({ compass, moon, notifications, playCircleOutline, pulse, sunny });
  }

  /** Every time the tab is shown: the permission may have changed in the system settings meanwhile. */
  async ionViewWillEnter(): Promise<void> {
    await this.checkNotificationPermission();
  }

  /** "Wechseln": open the field with the current name. */
  startChangingUser(): void {
    this.username.reset(this.settings.username());
    this.changingUser.set(true);
  }

  cancelChangingUser(): void {
    this.username.reset(this.settings.username());
    this.changingUser.set(false);
  }

  /** Error text under the field. An invalid name is not saved, the previous one stays. */
  protected usernameError(): string | undefined {
    const error = this.username.getError('invalid') as string | undefined;
    const saved = this.settings.username();
    return error && saved ? `${error} Angemeldet bleibt «${saved}».` : error;
  }

  /** Signs in with the entered name (button "Anmelden"/"Wechseln" or Enter key). */
  async saveUsername(): Promise<void> {
    this.username.markAsTouched();
    if (this.username.invalid) return;
    const username = this.username.value.trim();
    this.changingUser.set(false);
    if (username === this.settings.username()) return;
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

  /** Plays the vibration pattern once: from far away (slow, light) to almost there (fast, strong). */
  async testVibration(): Promise<void> {
    if (this.testingVibration()) return;
    this.testingVibration.set(true);
    try {
      await this.proximity.demo();
    } finally {
      this.testingVibration.set(false);
    }
  }

  /** Turning notifications on asks for the permission (needs a tap in the browser). */
  async setNotifications(enabled: boolean): Promise<void> {
    await this.settings.setNotifications(enabled);
    if (enabled) await this.notifications.requestPermission();
    await this.checkNotificationPermission();
  }

  private async checkNotificationPermission(): Promise<void> {
    const blocked = (await this.notifications.permissionState()) === 'denied';
    this.notificationsBlocked.set(this.settings.notifications() && blocked);
  }

  private async showToast(message: string, color?: string): Promise<void> {
    const toast = await this.toast.create({ message, color, duration: 2000, position: 'bottom' });
    await toast.present();
  }
}
