import { effect, inject, Injectable, signal, untracked } from '@angular/core';

import type { Note, NoteUpdate } from '../models/note.model';
import { errorMessage } from '../utils/error-message';

import type { GeoPosition } from './location.service';
import { NotesService } from './notes.service';
import { SettingsService } from './settings.service';

/**
 * Holds the notes of the current user so that all pages share the same data.
 * Reloads automatically when the username changes.
 */
@Injectable({ providedIn: 'root' })
export class NotesStore {
  private readonly api = inject(NotesService);
  private readonly settings = inject(SettingsService);

  private readonly _notes = signal<Note[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly notes = this._notes.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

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
  async create(input: { title: string; content: string | null }, position: GeoPosition): Promise<Note> {
    const note = await this.api.createNote({
      author: this.settings.username(),
      title: input.title,
      content: input.content,
      latitude: position.latitude,
      longitude: position.longitude,
      media_url: null,
      media_type: null,
    });
    this._notes.update((notes) => [note, ...notes]);
    return note;
  }

  async update(id: string, changes: NoteUpdate): Promise<Note> {
    const note = await this.api.updateNote(id, changes);
    this._notes.update((notes) => notes.map((n) => (n.id === id ? note : n)));
    return note;
  }

  async remove(note: Note): Promise<void> {
    await this.api.deleteNote(note);
    this._notes.update((notes) => notes.filter((n) => n.id !== note.id));
  }
}
