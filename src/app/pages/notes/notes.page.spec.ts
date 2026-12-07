import { TestBed } from '@angular/core/testing';

import { testProviders } from '../../../testing/test-providers';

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
});
