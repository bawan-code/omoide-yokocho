import { TestBed } from '@angular/core/testing';

import type { FakeLocationService } from '../../testing/test-providers';
import { AT_TEST_NOTE, AWAY_FROM_TEST_NOTE, TEST_NOTE, testProviders } from '../../testing/test-providers';

import { LocationService } from './location.service';
import { NotesStore } from './notes-store.service';
import { SettingsService } from './settings.service';

describe('NotesStore', () => {
  let store: NotesStore;
  let settings: SettingsService;

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: testProviders });
    store = TestBed.inject(NotesStore);
    settings = TestBed.inject(SettingsService);
    await settings.ready;
  });

  it('loads no notes without a username', async () => {
    await settings.setUsername('');
    await store.load();
    expect(store.notes()).toEqual([]);
  });

  it('loads, creates, updates and removes notes of the current user', async () => {
    await settings.setUsername('tester');
    await store.load();
    expect(store.notes()).toEqual([TEST_NOTE]);

    const created = await store.create({ title: 'Neu', content: null }, { latitude: 1, longitude: 2, accuracy: 5 });
    expect(created.author).toBe('tester');
    // The compass plays the arrival of the new memory
    expect(store.arrival()).toBe(created.id);
    store.clearArrival();
    expect(store.arrival()).toBeNull();
    expect(created.latitude).toBe(1);
    expect(store.notes()).toHaveLength(2);

    await store.update(TEST_NOTE.id, { title: 'Geändert' });
    expect(store.notes().some((n) => n.title === 'Geändert')).toBe(true);

    await store.remove(TEST_NOTE);
    expect(store.notes().some((n) => n.id === TEST_NOTE.id && n.title === 'Geändert')).toBe(false);
  });

  it('adds distance, direction and lock state to every note', async () => {
    const location = TestBed.inject(LocationService) as unknown as FakeLocationService;
    await settings.setUsername('tester');
    await store.load();

    // Unknown position: everything locked
    expect(store.located()[0]).toMatchObject({ distance: null, bearing: null, unlocked: false });
    expect(store.nearest()).toBeNull();

    // About 111 m north of the note: the note lies south (180°) and is locked
    location.position.set(AWAY_FROM_TEST_NOTE);
    const away = store.located()[0];
    expect(away.distance).toBeCloseTo(111.2, 0);
    expect(away.bearing).toBeCloseTo(180, 0);
    expect(away.unlocked).toBe(false);

    // On site: unlocked
    location.position.set(AT_TEST_NOTE);
    expect(store.located()[0].unlocked).toBe(true);
    expect(store.nearest()?.note.id).toBe(TEST_NOTE.id);
  });
});
