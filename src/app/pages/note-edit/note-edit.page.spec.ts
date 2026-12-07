import { TestBed } from '@angular/core/testing';

import { testProviders } from '../../../testing/test-providers';

import { NoteEditPage } from './note-edit.page';

describe('NoteEditPage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NoteEditPage],
      providers: testProviders,
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(NoteEditPage);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});
