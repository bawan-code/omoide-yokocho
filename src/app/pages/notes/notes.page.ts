import { NgTemplateOutlet } from '@angular/common';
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
import { arrowBack, createOutline, lockClosed, lockOpen, sparkles, trashOutline } from 'ionicons/icons';

import type { Note } from '../../models/note.model';
import type { LocatedNote } from '../../services/notes-store.service';
import { NotesStore } from '../../services/notes-store.service';
import { SettingsService } from '../../services/settings.service';
import { formatRelativeDate } from '../../utils/date';
import { errorMessage } from '../../utils/error-message';
import { formatDistance } from '../../utils/geo';

/** Nearest first; without a position (distance unknown) the newest first. */
function byDistance(a: LocatedNote, b: LocatedNote): number {
  if (a.distance !== null && b.distance !== null) return a.distance - b.distance;
  if (a.distance !== null) return -1;
  if (b.distance !== null) return 1;
  return b.note.created_at.localeCompare(a.note.created_at);
}

@Component({
  selector: 'app-notes',
  templateUrl: 'notes.page.html',
  styleUrls: ['notes.page.scss'],
  imports: [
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
  protected readonly formatRelativeDate = formatRelativeDate;

  /** Notes within the unlock radius: shown in their own list at the top. */
  protected readonly unlockedNotes = computed(() =>
    this.store
      .located()
      .filter((item) => item.unlocked)
      .sort(byDistance),
  );
  /** All other notes (locked, or no position yet). */
  protected readonly lockedNotes = computed(() =>
    this.store
      .located()
      .filter((item) => !item.unlocked)
      .sort(byDistance),
  );

  constructor() {
    addIcons({ arrowBack, createOutline, lockClosed, lockOpen, sparkles, trashOutline });
  }

  async refresh(event: RefresherCustomEvent): Promise<void> {
    await this.store.load();
    await event.target.complete();
  }

  async confirmDelete(note: Note, sliding: IonItemSliding): Promise<void> {
    await sliding.close();
    const alert = await this.alert.create({
      header: 'Erinnerung löschen?',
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
      await this.showToast('Erinnerung gelöscht');
    } catch (error) {
      await this.showToast(`Löschen fehlgeschlagen: ${errorMessage(error)}`, 'danger');
    }
  }

  private async showToast(message: string, color?: string): Promise<void> {
    const toast = await this.toast.create({ message, color, duration: 2000, position: 'bottom' });
    await toast.present();
  }
}
