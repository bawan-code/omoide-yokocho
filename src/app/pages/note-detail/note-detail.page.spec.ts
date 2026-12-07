import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';

import type { FakeLocationService } from '../../../testing/test-providers';
import { AT_TEST_NOTE, AWAY_FROM_TEST_NOTE, TEST_NOTE, testProviders } from '../../../testing/test-providers';
import { LocationService } from '../../services/location.service';

import { NoteDetailPage } from './note-detail.page';

describe('NoteDetailPage', () => {
  let fixture: ComponentFixture<NoteDetailPage>;
  let location: FakeLocationService;
  const text = (): string => (fixture.nativeElement as HTMLElement).textContent ?? '';

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NoteDetailPage],
      providers: testProviders,
    }).compileComponents();
    location = TestBed.inject(LocationService) as unknown as FakeLocationService;
    fixture = TestBed.createComponent(NoteDetailPage);
    fixture.componentRef.setInput('id', TEST_NOTE.id);
  });

  /** The note is loaded asynchronously, so wait until its title is rendered. */
  async function waitForNote(): Promise<void> {
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(text()).toContain(TEST_NOTE.title);
    });
  }

  it('hides the content while the own position is unknown', async () => {
    await waitForNote();
    expect(text()).toContain('Standort wird ermittelt');
    expect(text()).not.toContain(TEST_NOTE.content);
  });

  it('shows only the remaining distance when away from the note', async () => {
    location.position.set(AWAY_FROM_TEST_NOTE);
    await waitForNote();
    // About 111 m away, unlock radius 25 m
    expect(text()).toContain('noch 86 m');
    expect(text()).not.toContain(TEST_NOTE.content);
  });

  it('shows the content on site and hides it again when walking away', async () => {
    location.position.set(AT_TEST_NOTE);
    await waitForNote();
    expect(text()).toContain(TEST_NOTE.content);
    expect(text()).toContain('Entsperrt');

    location.position.set(AWAY_FROM_TEST_NOTE);
    fixture.detectChanges();
    expect(text()).not.toContain(TEST_NOTE.content);
  });
});
