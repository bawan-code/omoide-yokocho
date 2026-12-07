import { TestBed } from '@angular/core/testing';

import { TEST_NOTE, testProviders } from '../../testing/test-providers';
import type { Note } from '../models/note.model';

import type { LocatedNote } from './notes-store.service';
import { NotificationService } from './notification.service';
import { ProximityService } from './proximity.service';
import { SettingsService } from './settings.service';

/** A note created long ago, so it is not treated as "just created here". */
const OLD_NOTE: Note = { ...TEST_NOTE, created_at: '2026-01-12T10:00:00Z' };
const at = (distance: number | null, note: Note = OLD_NOTE): LocatedNote => ({
  note,
  distance,
  bearing: 0,
  unlocked: distance !== null && distance <= 25,
});

describe('ProximityService', () => {
  let proximity: ProximityService;
  let settings: SettingsService;
  let notified: Note[];

  beforeEach(async () => {
    notified = [];
    TestBed.configureTestingModule({
      providers: [
        ...testProviders,
        { provide: NotificationService, useValue: { notifyNearby: async (note: Note) => void notified.push(note) } },
      ],
    });
    proximity = TestBed.inject(ProximityService);
    settings = TestBed.inject(SettingsService);
    await settings.ready;
    await settings.setNotifications(true);
  });

  it('notifies once when arriving at a note', async () => {
    await proximity.checkArrivals([at(200)]);
    expect(notified).toHaveLength(0);

    await proximity.checkArrivals([at(20)]);
    await proximity.checkArrivals([at(5)]);
    expect(notified).toEqual([OLD_NOTE]);
  });

  it('notifies again only after really leaving (GPS jumps are ignored)', async () => {
    await proximity.checkArrivals([at(20)]);
    // 30 m is just outside the radius, could be a GPS jump: still counts as "there"
    await proximity.checkArrivals([at(30)]);
    await proximity.checkArrivals([at(20)]);
    expect(notified).toHaveLength(1);

    // Clearly left (> 25 m + 10 m margin) and came back
    await proximity.checkArrivals([at(80)]);
    await proximity.checkArrivals([at(10)]);
    expect(notified).toHaveLength(2);
  });

  it('does not notify for a note that was just created on the spot', async () => {
    const fresh = { ...OLD_NOTE, id: 'fresh', created_at: new Date().toISOString() };
    await proximity.checkArrivals([at(0, fresh)]);
    expect(notified).toHaveLength(0);
  });

  it('does not notify when notifications are turned off', async () => {
    await settings.setNotifications(false);
    await proximity.checkArrivals([at(10)]);
    expect(notified).toHaveLength(0);
  });
});
