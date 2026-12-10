import { DatePipe, NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { RefresherCustomEvent } from '@ionic/angular';
import {
  AlertController,
  IonButton,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonItemOption,
  IonItemOptions,
  IonItemSliding,
  IonLabel,
  IonList,
  IonRefresher,
  IonRefresherContent,
  IonSpinner,
  IonText,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { createOutline, lockClosed, lockOpen, sparkles, trashOutline } from 'ionicons/icons';

import type { Note } from '../../models/note.model';
import { NotesStore } from '../../services/notes-store.service';
import { SettingsService } from '../../services/settings.service';
import { errorMessage } from '../../utils/error-message';
import { formatDistance } from '../../utils/geo';

@Component({
  selector: 'app-notes',
  templateUrl: 'notes.page.html',
  styleUrls: ['notes.page.scss'],
  imports: [
    DatePipe,
    NgTemplateOutlet,
    RouterLink,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonRefresher,
    IonRefresherContent,
    IonList,
    IonItemSliding,
    IonItem,
    IonLabel,
    IonItemOptions,
    IonItemOption,
    IonIcon,
    IonSpinner,
    IonText,
    IonButton,
  ],
})
export class NotesPage {
  protected readonly store = inject(NotesStore);
  protected readonly settings = inject(SettingsService);
  private readonly alert = inject(AlertController);
  private readonly toast = inject(ToastController);
  protected readonly formatDistance = formatDistance;

  /** Notes within the unlock radius: shown in their own list at the top. */
  protected readonly unlockedNotes = computed(() => this.store.located().filter((item) => item.unlocked));
  /** All other notes (locked, or no position yet). */
  protected readonly lockedNotes = computed(() => this.store.located().filter((item) => !item.unlocked));

  constructor() {
    addIcons({ createOutline, lockClosed, lockOpen, sparkles, trashOutline });
  }

  async refresh(event: RefresherCustomEvent): Promise<void> {
    await this.store.load();
    await event.target.complete();
  }

  async confirmDelete(note: Note, sliding: IonItemSliding): Promise<void> {
    await sliding.close();
    const alert = await this.alert.create({
      header: 'Notiz löschen?',
      message: `«${note.title}» wird endgültig gelöscht.`,
      buttons: [
        { text: 'Abbrechen', role: 'cancel' },
        { text: 'Löschen', role: 'destructive', handler: () => void this.delete(note) },
      ],
    });
    await alert.present();
  }

  private async delete(note: Note): Promise<void> {
    try {
      await this.store.remove(note);
      await this.showToast('Notiz gelöscht');
    } catch (error) {
      await this.showToast(`Löschen fehlgeschlagen: ${errorMessage(error)}`, 'danger');
    }
  }

  private async showToast(message: string, color?: string): Promise<void> {
    const toast = await this.toast.create({ message, color, duration: 2000, position: 'bottom' });
    await toast.present();
  }
}
