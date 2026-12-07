import type { EnvironmentProviders, Provider } from '@angular/core';
import { Injectable, signal } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideIonicAngular } from '@ionic/angular';

import type { Note } from '../app/models/note.model';
import type { GeoPosition } from '../app/services/location.service';
import { LocationService } from '../app/services/location.service';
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

/** Exactly at the test note. */
export const AT_TEST_NOTE: GeoPosition = { latitude: TEST_NOTE.latitude, longitude: TEST_NOTE.longitude, accuracy: 5 };
/** About 111 m north of the test note. */
export const AWAY_FROM_TEST_NOTE: GeoPosition = { ...AT_TEST_NOTE, latitude: TEST_NOTE.latitude + 0.001 };

/** NotesService replacement so unit tests never call Supabase. */
export const fakeNotesService: Partial<NotesService> = {
  getNotes: async () => [TEST_NOTE],
  getNote: async () => TEST_NOTE,
  createNote: async (note) => ({ ...TEST_NOTE, ...note }),
  updateNote: async (_id, changes) => ({ ...TEST_NOTE, ...changes }),
  deleteNote: async () => undefined,
};

/** LocationService replacement: no GPS, the test sets the position. */
@Injectable()
export class FakeLocationService {
  readonly position = signal<GeoPosition | null>(null);
  readonly error = signal<string | null>(null);
  start = async (): Promise<void> => undefined;
  retry = async (): Promise<void> => undefined;
  getCurrentPosition = async (): Promise<GeoPosition> => this.position() ?? AT_TEST_NOTE;
}

/** Providers every page test needs: router, Ionic, fake NotesService and fake LocationService. */
export const testProviders: (Provider | EnvironmentProviders)[] = [
  provideRouter([]),
  provideIonicAngular(),
  { provide: NotesService, useValue: fakeNotesService },
  { provide: LocationService, useClass: FakeLocationService },
];
