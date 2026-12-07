import type { OnInit } from '@angular/core';
import { Component, computed, inject, input, signal } from '@angular/core';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonSpinner,
  IonTextarea,
  IonTitle,
  IonToolbar,
  NavController,
  ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { lockClosed } from 'ionicons/icons';

import { LocationService } from '../../services/location.service';
import { NotesStore } from '../../services/notes-store.service';
import { errorMessage } from '../../utils/error-message';

export const TITLE_MAX_LENGTH = 100;

/** Creates a new note at the current location (`/note/new`) or edits one (`/note/:id/edit`). */
@Component({
  selector: 'app-note-edit',
  templateUrl: 'note-edit.page.html',
  styleUrls: ['note-edit.page.scss'],
  imports: [
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    IonList,
    IonItem,
    IonInput,
    IonTextarea,
    IonButton,
    IonSpinner,
    IonNote,
    IonIcon,
    IonLabel,
  ],
})
export class NoteEditPage implements OnInit {
  /** Route parameter, only set when editing. */
  readonly id = input<string>();

  private readonly store = inject(NotesStore);
  private readonly location = inject(LocationService);
  private readonly nav = inject(NavController);
  private readonly toast = inject(ToastController);

  protected readonly titleMaxLength = TITLE_MAX_LENGTH;
  protected readonly isEdit = computed(() => !!this.id());
  protected readonly title = signal('');
  protected readonly content = signal('');
  protected readonly saving = signal(false);
  protected readonly loading = signal(false);
  protected readonly canSave = computed(() => this.title().trim().length > 0 && !this.saving() && !this.loading());
  /**
   * When editing a note away from its place, only the title may be changed:
   * the content stays hidden, just like on the detail page.
   */
  protected readonly contentLocked = computed(() => {
    const id = this.id();
    return !!id && !this.store.locatedById(id)?.unlocked;
  });

  constructor() {
    addIcons({ lockClosed });
  }

  async ngOnInit(): Promise<void> {
    const id = this.id();
    if (!id) return;
    this.loading.set(true);
    try {
      const note = await this.store.get(id);
      this.title.set(note.title);
      this.content.set(note.content ?? '');
    } catch (error) {
      await this.showToast(`Notiz konnte nicht geladen werden: ${errorMessage(error)}`, 'danger');
      this.nav.back();
    } finally {
      this.loading.set(false);
    }
  }

  async save(): Promise<void> {
    if (!this.canSave()) return;
    const title = this.title().trim();
    const content = this.content().trim() || null;
    const id = this.id();
    this.saving.set(true);
    try {
      if (id) {
        await this.store.update(id, this.contentLocked() ? { title } : { title, content });
        await this.showToast('Änderungen gespeichert');
        this.nav.back();
      } else {
        const position = await this.getPosition();
        if (!position) return;
        await this.store.create({ title, content }, position);
        await this.showToast('Erinnerung hier hinterlegt');
        await this.nav.navigateBack('/tabs/compass');
      }
    } catch (error) {
      await this.showToast(`Speichern fehlgeschlagen: ${errorMessage(error)}`, 'danger');
    } finally {
      this.saving.set(false);
    }
  }

  private async getPosition() {
    try {
      return await this.location.getCurrentPosition();
    } catch (error) {
      await this.showToast(`Standort nicht verfügbar: ${errorMessage(error)}`, 'danger');
      return null;
    }
  }

  private async showToast(message: string, color?: string): Promise<void> {
    const toast = await this.toast.create({ message, color, duration: 2000, position: 'bottom' });
    await toast.present();
  }
}
