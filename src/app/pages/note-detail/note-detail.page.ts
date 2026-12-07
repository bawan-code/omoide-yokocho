import { DatePipe } from '@angular/common';
import type { OnInit } from '@angular/core';
import { Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonContent,
  IonHeader,
  IonIcon,
  IonSpinner,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { createOutline } from 'ionicons/icons';

import type { Note } from '../../models/note.model';
import { NotesStore } from '../../services/notes-store.service';
import { errorMessage } from '../../utils/error-message';

/** Shows one note (`/note/:id`). The lock while not on site follows in step 2. */
@Component({
  selector: 'app-note-detail',
  templateUrl: 'note-detail.page.html',
  styleUrls: ['note-detail.page.scss'],
  imports: [
    DatePipe,
    RouterLink,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonButton,
    IonIcon,
    IonTitle,
    IonContent,
    IonCard,
    IonCardHeader,
    IonCardSubtitle,
    IonCardContent,
    IonSpinner,
    IonText,
  ],
})
export class NoteDetailPage implements OnInit {
  readonly id = input.required<string>();

  private readonly store = inject(NotesStore);

  /** Fallback if the note is not in the loaded list (e.g. opened by direct link). */
  private readonly fetched = signal<Note | null>(null);
  protected readonly error = signal<string | null>(null);
  /** Prefers the store, so edits made on the edit page show up immediately. */
  protected readonly note = computed(() => this.store.notes().find((n) => n.id === this.id()) ?? this.fetched());

  constructor() {
    addIcons({ createOutline });
  }

  async ngOnInit(): Promise<void> {
    try {
      this.fetched.set(await this.store.get(this.id()));
    } catch (error) {
      this.error.set(errorMessage(error));
    }
  }
}
