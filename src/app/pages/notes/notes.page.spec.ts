import { TestBed } from '@angular/core/testing';

import type { FakeLocationService } from '../../../testing/test-providers';
import { AT_TEST_NOTE, AWAY_FROM_TEST_NOTE, testProviders } from '../../../testing/test-providers';
import { LocationService } from '../../services/location.service';
import { NotesStore } from '../../services/notes-store.service';
import { SettingsService } from '../../services/settings.service';

import { NotesPage } from './notes.page';

describe('NotesPage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NotesPage],
      providers: testProviders,
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(NotesPage);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('shows unlocked notes in their own list above the others', async () => {
    const settings = TestBed.inject(SettingsService);
    await settings.ready;
    await settings.setUsername('tester');
    await TestBed.inject(NotesStore).load();
    const location = TestBed.inject(LocationService) as unknown as FakeLocationService;

    const fixture = TestBed.createComponent(NotesPage);
    const element: HTMLElement = fixture.nativeElement;

    // Away from the note: only the normal list
    location.position.set(AWAY_FROM_TEST_NOTE);
    fixture.detectChanges();
    expect(element.querySelector('.memory-card.lit')).toBeNull();
    expect(element.querySelectorAll('ion-item-sliding')).toHaveLength(1);

    // On site: the note moves to the "Hier vor Ort" list and its card lights up
    location.position.set(AT_TEST_NOTE);
    fixture.detectChanges();
    expect(element.querySelector('h2.section-title.here')).not.toBeNull();
    expect(element.querySelectorAll('ion-item-sliding.memory-card.lit')).toHaveLength(1);
    expect(element.querySelectorAll('ion-item-sliding')).toHaveLength(1);
  });
});
