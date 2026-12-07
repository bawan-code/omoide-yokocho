import { TestBed } from '@angular/core/testing';

import { TEST_NOTE, testProviders } from '../../testing/test-providers';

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
    expect(created.latitude).toBe(1);
    expect(store.notes()).toHaveLength(2);

    await store.update(TEST_NOTE.id, { title: 'Geändert' });
    expect(store.notes().some((n) => n.title === 'Geändert')).toBe(true);

    await store.remove(TEST_NOTE);
    expect(store.notes().some((n) => n.id === TEST_NOTE.id && n.title === 'Geändert')).toBe(false);
  });
});
