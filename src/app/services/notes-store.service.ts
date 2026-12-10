import { computed, effect, inject, Injectable, signal, untracked } from '@angular/core';

import type { MediaType, Note, NoteUpdate } from '../models/note.model';
import { errorMessage } from '../utils/error-message';
import { bearingDegrees, distanceMeters, UNLOCK_RADIUS_M } from '../utils/geo';

import type { GeoPosition } from './location.service';
import { LocationService } from './location.service';
import { NotesService } from './notes.service';
import { SettingsService } from './settings.service';

/** A note together with where it lies from the current position. */
export interface LocatedNote {
  note: Note;
  /** Distance in metres, `null` while the own position is unknown. */
  distance: number | null;
  /** Direction in degrees from north, `null` while the own position is unknown. */
  bearing: number | null;
  /** Content may be shown: the user is within the unlock radius. */
  unlocked: boolean;
}

/**
 * Holds the notes of the current user so that all pages share the same data.
 * Reloads automatically when the username changes.
 */
@Injectable({ providedIn: 'root' })
export class NotesStore {
  private readonly api = inject(NotesService);
  private readonly settings = inject(SettingsService);
  private readonly location = inject(LocationService);

  private readonly _notes = signal<Note[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly notes = this._notes.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  private readonly _arrival = signal<string | null>(null);
  /**
   * Id of the memory that was just left here. The compass shows its light flying from the + button
   * into the lantern; until then the memory is not counted in the lantern yet.
   */
  readonly arrival = this._arrival.asReadonly();

  /** The arrival animation is over (or was skipped). */
  clearArrival(): void {
    this._arrival.set(null);
  }

  /** All notes with distance, direction and lock state, updated with every new position. */
  readonly located = computed<LocatedNote[]>(() => {
    const position = this.location.position();
    return this._notes().map((note) => {
      if (!position) return { note, distance: null, bearing: null, unlocked: false };
      const distance = distanceMeters(position, note);
      return { note, distance, bearing: bearingDegrees(position, note), unlocked: distance <= UNLOCK_RADIUS_M };
    });
  });

  /** The closest note, `null` if there are no notes or the position is unknown. */
  readonly nearest = computed<LocatedNote | null>(() =>
    this.located().reduce<LocatedNote | null>(
      (closest, item) =>
        item.distance !== null && (closest === null || item.distance < closest.distance!) ? item : closest,
      null,
    ),
  );

  /** Lookup of a located note by id. */
  locatedById(id: string): LocatedNote | undefined {
    return this.located().find((item) => item.note.id === id);
  }

  constructor() {
    effect(() => {
      this.settings.username();
      untracked(() => void this.load());
    });
  }

  /** Loads all notes of the current user from Supabase. */
  async load(): Promise<void> {
    await this.settings.ready;
    const author = this.settings.username();
    if (!author) {
      this._notes.set([]);
      return;
    }
    this._loading.set(true);
    try {
      this._notes.set(await this.api.getNotes(author));
      this._error.set(null);
    } catch (error) {
      this._error.set(errorMessage(error));
    } finally {
      this._loading.set(false);
    }
  }

  /** Returns a note from the loaded list, or fetches it from Supabase. */
  async get(id: string): Promise<Note> {
    return this._notes().find((note) => note.id === id) ?? this.api.getNote(id);
  }

  /** Creates a note at the given position for the current user. */
  async create(
    input: { title: string; content: string | null; media_url?: string | null; media_type?: MediaType | null },
    position: GeoPosition,
  ): Promise<Note> {
    const note = await this.api.createNote({
      author: this.settings.username(),
      title: input.title,
      content: input.content,
      latitude: position.latitude,
      longitude: position.longitude,
      media_url: input.media_url ?? null,
      media_type: input.media_type ?? null,
    });
    this._notes.update((notes) => [note, ...notes]);
    this._arrival.set(note.id);
    return note;
  }

  async update(id: string, changes: NoteUpdate): Promise<Note> {
    const note = await this.api.updateNote(id, changes);
    this._notes.update((notes) => notes.map((n) => (n.id === id ? note : n)));
    return note;
  }

  /** Uploads a photo, video or voice message and returns its public URL. */
  uploadMedia(file: Blob, type: MediaType): Promise<string> {
    return this.api.uploadMedia(file, type);
  }

  /** Removes a media file that is no longer used. */
  deleteMedia(mediaUrl: string): Promise<void> {
    return this.api.deleteMedia(mediaUrl);
  }

  async remove(note: Note): Promise<void> {
    await this.api.deleteNote(note);
    this._notes.update((notes) => notes.filter((n) => n.id !== note.id));
  }
}
