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
  IonProgressBar,
  IonSpinner,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { createOutline, lockClosed, lockOpen } from 'ionicons/icons';

import type { Note } from '../../models/note.model';
import { LocationService } from '../../services/location.service';
import { NotesStore } from '../../services/notes-store.service';
import { errorMessage } from '../../utils/error-message';
import { COMPASS_RANGE_M, distanceMeters, formatDistance, UNLOCK_RADIUS_M } from '../../utils/geo';

/**
 * Shows one note (`/note/:id`).
 * The content is only visible within the unlock radius and hides again when the user walks away.
 */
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
    IonProgressBar,
    IonSpinner,
    IonText,
  ],
})
export class NoteDetailPage implements OnInit {
  readonly id = input.required<string>();

  private readonly store = inject(NotesStore);
  private readonly location = inject(LocationService);

  /** Fallback if the note is not in the loaded list (e.g. opened by direct link). */
  private readonly fetched = signal<Note | null>(null);
  protected readonly error = signal<string | null>(null);
  protected readonly unlockRadius = UNLOCK_RADIUS_M;

  /** Prefers the store, so edits made on the edit page show up immediately. */
  protected readonly note = computed(() => this.store.notes().find((n) => n.id === this.id()) ?? this.fetched());

  /** Distance to the note in metres, `null` while the own position is unknown. */
  protected readonly distance = computed(() => {
    const note = this.note();
    const position = this.location.position();
    return note && position ? distanceMeters(position, note) : null;
  });

  protected readonly unlocked = computed(() => {
    const distance = this.distance();
    return distance !== null && distance <= UNLOCK_RADIUS_M;
  });

  /** Remaining way until the note unlocks, e.g. "noch 95 m". */
  protected readonly remaining = computed(() => {
    const distance = this.distance();
    return distance === null ? '' : formatDistance(Math.max(0, distance - UNLOCK_RADIUS_M));
  });

  /** 0 at the edge of the compass range (or further), 1 at the unlock radius. */
  protected readonly progress = computed(() => {
    const distance = this.distance();
    if (distance === null) return 0;
    const progress = 1 - (distance - UNLOCK_RADIUS_M) / (COMPASS_RANGE_M - UNLOCK_RADIUS_M);
    return Math.min(1, Math.max(0, progress));
  });

  constructor() {
    addIcons({ createOutline, lockClosed, lockOpen });
  }

  async ngOnInit(): Promise<void> {
    try {
      this.fetched.set(await this.store.get(this.id()));
    } catch (error) {
      this.error.set(errorMessage(error));
    }
  }
}
