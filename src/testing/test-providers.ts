import type { EnvironmentProviders, Provider } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideIonicAngular } from '@ionic/angular';

import type { Note } from '../app/models/note.model';
import { NotesService } from '../app/services/notes.service';

export const TEST_NOTE: Note = {
  id: 'test-id',
  created_at: '2026-01-12T10:00:00Z',
  author: 'tester',
  title: 'Erster Schnee',
  content: 'Hier lag zum ersten Mal Schnee.',
  latitude: 47.3769,
  longitude: 8.5417,
  media_url: null,
  media_type: null,
};

/** NotesService replacement so unit tests never call Supabase. */
export const fakeNotesService: Partial<NotesService> = {
  getNotes: async () => [TEST_NOTE],
  getNote: async () => TEST_NOTE,
  createNote: async (note) => ({ ...TEST_NOTE, ...note }),
  updateNote: async (_id, changes) => ({ ...TEST_NOTE, ...changes }),
  deleteNote: async () => undefined,
};

/** Providers every page test needs: router, Ionic and the fake NotesService. */
export const testProviders: (Provider | EnvironmentProviders)[] = [
  provideRouter([]),
  provideIonicAngular(),
  { provide: NotesService, useValue: fakeNotesService },
];
