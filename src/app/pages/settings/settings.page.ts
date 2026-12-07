import { Component, inject } from '@angular/core';
import {
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonList,
  IonNote,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';

import { SettingsService } from '../../services/settings.service';

@Component({
  selector: 'app-settings',
  templateUrl: 'settings.page.html',
  styleUrls: ['settings.page.scss'],
  imports: [IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem, IonInput, IonNote],
})
export class SettingsPage {
  protected readonly settings = inject(SettingsService);
  private readonly toast = inject(ToastController);

  /** Saves the username when the input loses focus (ionChange), not on every keystroke. */
  async saveUsername(value: string | number | null | undefined): Promise<void> {
    const username = String(value ?? '').trim();
    if (username === this.settings.username()) return;
    await this.settings.setUsername(username);
    const toast = await this.toast.create({
      message: username ? `Angemeldet als «${username}»` : 'Benutzername entfernt',
      duration: 1500,
      position: 'bottom',
    });
    await toast.present();
  }
}
