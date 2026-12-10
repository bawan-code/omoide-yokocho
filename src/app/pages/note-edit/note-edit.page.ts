import { DecimalPipe } from '@angular/common';
import type { OnInit } from '@angular/core';
import { Component, computed, inject, input, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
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
  IonListHeader,
  IonSpinner,
  IonTextarea,
  IonTitle,
  IonToolbar,
  AlertController,
  NavController,
  ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { location as locationIcon, lockClosed } from 'ionicons/icons';

import type { MediaDraft } from '../../components/media-capture/media-capture.component';
import { MediaCaptureComponent } from '../../components/media-capture/media-capture.component';
import type { MediaType } from '../../models/note.model';
import { LocationService } from '../../services/location.service';
import { NotesStore } from '../../services/notes-store.service';
import { errorMessage } from '../../utils/error-message';
import { formatDistance, GOOD_ACCURACY_M, UNLOCK_RADIUS_M } from '../../utils/geo';
import {
  asValidator,
  CONTENT_MAX_LENGTH,
  TITLE_MAX_LENGTH,
  validateContent,
  validateTitle,
} from '../../utils/validation';

/** Creates a new note at the current location (`/note/new`) or edits one (`/note/:id/edit`). */
@Component({
  selector: 'app-note-edit',
  templateUrl: 'note-edit.page.html',
  styleUrls: ['note-edit.page.scss'],
  imports: [
    DecimalPipe,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    IonList,
    IonListHeader,
    IonItem,
    IonInput,
    IonTextarea,
    IonButton,
    IonSpinner,
    IonIcon,
    IonLabel,
    ReactiveFormsModule,
    MediaCaptureComponent,
  ],
})
export class NoteEditPage implements OnInit {
  /** Route parameter, only set when editing. */
  readonly id = input<string>();

  private readonly store = inject(NotesStore);
  protected readonly location = inject(LocationService);
  private readonly nav = inject(NavController);
  private readonly toast = inject(ToastController);
  private readonly alert = inject(AlertController);

  protected readonly titleMaxLength = TITLE_MAX_LENGTH;
  protected readonly contentMaxLength = CONTENT_MAX_LENGTH;
  protected readonly isEdit = computed(() => !!this.id());
  /** Form fields with their rules (utils/validation.ts). Ionic shows the error once a field was left. */
  readonly title = new FormControl('', { nonNullable: true, validators: asValidator(validateTitle) });
  protected readonly content = new FormControl('', { nonNullable: true, validators: asValidator(validateContent) });
  /** Photo, video or voice message of the note. */
  protected readonly media = signal<MediaDraft>({ kind: 'none' });
  /** Media of the note when the page was opened, to delete it if replaced or removed. */
  private originalMedia: { url: string; type: MediaType } | null = null;
  protected readonly saving = signal(false);
  protected readonly loading = signal(false);
  /** Saving or loading: the save button is disabled. */
  protected readonly busy = computed(() => this.saving() || this.loading());
  /** New memory: the current position is not precise enough (see GOOD_ACCURACY_M). */
  protected readonly inaccurate = computed(() => (this.location.position()?.accuracy ?? 0) > GOOD_ACCURACY_M);
  /** Editing: how far the user is from the memory, `null` if unknown. */
  protected readonly distance = computed(() => {
    const id = this.id();
    return id ? (this.store.locatedById(id)?.distance ?? null) : null;
  });
  protected readonly formatDistance = formatDistance;
  /** Set after saving, so leaving the page does not ask any more. */
  private saved = false;

  /**
   * When editing a note away from its place, only the title may be changed:
   * the content stays hidden, just like on the detail page.
   */
  protected readonly contentLocked = computed(() => {
    const id = this.id();
    return !!id && !this.store.locatedById(id)?.unlocked;
  });

  constructor() {
    addIcons({ lockClosed, location: locationIcon });
  }

  async ngOnInit(): Promise<void> {
    const id = this.id();
    if (!id) return;
    this.loading.set(true);
    try {
      const note = await this.store.get(id);
      this.title.setValue(note.title);
      this.content.setValue(note.content ?? '');
      if (note.media_url && note.media_type) {
        this.originalMedia = { url: note.media_url, type: note.media_type };
        this.media.set({ kind: 'existing', ...this.originalMedia });
      }
    } catch (error) {
      await this.showToast(`Erinnerung konnte nicht geladen werden: ${errorMessage(error)}`, 'danger');
      this.nav.back();
    } finally {
      this.loading.set(false);
    }
  }

  async save(): Promise<void> {
    if (this.busy()) return;
    // The content is not checked while it is locked (it is hidden and cannot be changed then)
    if (this.title.invalid || (!this.contentLocked() && this.content.invalid)) {
      this.title.markAsTouched();
      this.content.markAsTouched();
      await this.showToast('Bitte prüfe die rot markierten Felder.', 'warning');
      return;
    }
    const title = this.title.value.trim();
    const content = this.content.value.trim() || null;
    const id = this.id();
    this.saving.set(true);
    let uploadedUrl: string | null = null;
    try {
      if (id && this.contentLocked()) {
        // Away from the place only the title can change
        await this.store.update(id, { title });
      } else if (id) {
        const media = await this.prepareMedia();
        uploadedUrl = media.uploadedUrl;
        await this.store.update(id, { title, content, ...media.fields });
        await this.deleteReplacedMedia();
      } else {
        const position = await this.getPosition();
        if (!position || !(await this.confirmAccuracy(position.accuracy))) return;
        const media = await this.prepareMedia();
        uploadedUrl = media.uploadedUrl;
        await this.store.create({ title, content, ...media.fields }, position);
      }
      this.saved = true;
      // New memory: no toast, the compass shows its light flying into the lantern instead
      if (id) await this.showToast('Änderungen gespeichert');
      if (id) this.nav.back();
      else await this.nav.navigateBack('/tabs/compass');
    } catch (error) {
      // Do not leave an unused file in the bucket
      if (uploadedUrl) await this.store.deleteMedia(uploadedUrl).catch(() => undefined);
      await this.showToast(`Speichern fehlgeschlagen: ${errorMessage(error)}`, 'danger');
    } finally {
      this.saving.set(false);
    }
  }

  /** Something was entered or changed that would be lost when leaving. */
  hasUnsavedChanges(): boolean {
    if (this.saved) return false;
    const media = this.media();
    const original = this.originalMedia;
    const mediaChanged = original ? !(media.kind === 'existing' && media.url === original.url) : media.kind !== 'none';
    return this.title.dirty || this.content.dirty || mediaChanged;
  }

  /** Asked by the route guard before leaving: true = leave, false = stay on the page. */
  async confirmLeave(): Promise<boolean> {
    if (!this.hasUnsavedChanges()) return true;
    const alert = await this.alert.create({
      header: this.isEdit() ? 'Änderungen verwerfen?' : 'Erinnerung verwerfen?',
      message: 'Was du eingegeben oder aufgenommen hast, geht verloren.',
      buttons: [
        { text: 'Weiter bearbeiten', role: 'cancel' },
        { text: 'Verwerfen', role: 'destructive' },
      ],
    });
    await alert.present();
    const { role } = await alert.onDidDismiss();
    return role === 'destructive';
  }

  /** Imprecise position: explain the risk and let the user decide. */
  private async confirmAccuracy(accuracy: number): Promise<boolean> {
    if (accuracy <= GOOD_ACCURACY_M) return true;
    const alert = await this.alert.create({
      header: 'Standort ungenau',
      message:
        `Dein Standort ist nur auf ± ${Math.round(accuracy)} m genau. Öffnen lässt sich die Erinnerung später ` +
        `nur im Umkreis von ${UNLOCK_RADIUS_M} m. Draussen und nach ein paar Sekunden wird der Standort meist genauer.`,
      buttons: [
        { text: 'Warten', role: 'cancel' },
        { text: 'Trotzdem hinterlassen', role: 'confirm' },
      ],
    });
    await alert.present();
    const { role } = await alert.onDidDismiss();
    return role === 'confirm';
  }

  /** Uploads a new medium and returns the fields to store with the note. */
  private async prepareMedia(): Promise<{
    uploadedUrl: string | null;
    fields: { media_url: string | null; media_type: MediaType | null };
  }> {
    const media = this.media();
    if (media.kind === 'new') {
      const url = await this.store.uploadMedia(media.blob, media.type);
      return { uploadedUrl: url, fields: { media_url: url, media_type: media.type } };
    }
    if (media.kind === 'existing')
      return { uploadedUrl: null, fields: { media_url: media.url, media_type: media.type } };
    return { uploadedUrl: null, fields: { media_url: null, media_type: null } };
  }

  /** After a successful update: delete the old file if it was replaced or removed. */
  private async deleteReplacedMedia(): Promise<void> {
    const media = this.media();
    const original = this.originalMedia;
    if (!original || (media.kind === 'existing' && media.url === original.url)) return;
    await this.store.deleteMedia(original.url).catch(() => undefined);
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
