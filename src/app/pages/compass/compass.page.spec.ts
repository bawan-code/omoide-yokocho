import { TestBed } from '@angular/core/testing';

import type { FakeLocationService } from '../../../testing/test-providers';
import { AT_TEST_NOTE, fakeNotesService, TEST_NOTE, testProviders } from '../../../testing/test-providers';
import { LocationService } from '../../services/location.service';
import { NotesStore } from '../../services/notes-store.service';
import { NotesService } from '../../services/notes.service';
import { SettingsService } from '../../services/settings.service';

import { CompassPage } from './compass.page';

describe('CompassPage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CompassPage],
      providers: testProviders,
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(CompassPage);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('shows one swipeable card per unlocked note, closest first', async () => {
    const second = { ...TEST_NOTE, id: 'second', title: 'Zweite', latitude: TEST_NOTE.latitude + 0.0001 };
    TestBed.overrideProvider(NotesService, {
      useValue: { ...fakeNotesService, getNotes: async () => [second, TEST_NOTE] },
    });
    const settings = TestBed.inject(SettingsService);
    await settings.ready;
    await settings.setUsername('tester');
    await TestBed.inject(NotesStore).load();
    (TestBed.inject(LocationService) as unknown as FakeLocationService).position.set(AT_TEST_NOTE);

    const fixture = TestBed.createComponent(CompassPage);
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;

    const titles = [...element.querySelectorAll('.slide .memory-title')].map((el) => el.textContent?.trim());
    expect(titles).toEqual(['Erster Schnee', 'Zweite']);
    expect(element.querySelectorAll('.slide .memory-card.lit')).toHaveLength(2);
    expect(element.querySelectorAll('.pager button')).toHaveLength(2);
  });
});
