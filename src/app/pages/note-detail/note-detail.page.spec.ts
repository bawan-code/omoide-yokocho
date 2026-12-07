import { TestBed } from '@angular/core/testing';

import { TEST_NOTE, testProviders } from '../../../testing/test-providers';

import { NoteDetailPage } from './note-detail.page';

describe('NoteDetailPage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NoteDetailPage],
      providers: testProviders,
    }).compileComponents();
  });

  it('shows the note title and text', async () => {
    const fixture = TestBed.createComponent(NoteDetailPage);
    fixture.componentRef.setInput('id', TEST_NOTE.id);
    const element = fixture.nativeElement as HTMLElement;

    // The note is loaded asynchronously, so wait until it is rendered
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(element.textContent).toContain(TEST_NOTE.title);
    });
    expect(element.textContent).toContain(TEST_NOTE.content);
  });
});
