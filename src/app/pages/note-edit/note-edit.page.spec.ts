import { TestBed } from '@angular/core/testing';
import { ToastController } from '@ionic/angular';

import { testProviders } from '../../../testing/test-providers';
import { NotesStore } from '../../services/notes-store.service';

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

  it('does not save without a title and marks the field as invalid', async () => {
    const create = vi.spyOn(TestBed.inject(NotesStore), 'create');
    const toast = vi
      .spyOn(TestBed.inject(ToastController), 'create')
      .mockResolvedValue({ present: async () => undefined } as HTMLIonToastElement);
    const fixture = TestBed.createComponent(NoteEditPage);
    fixture.detectChanges();

    await fixture.componentInstance.save();
    fixture.detectChanges();

    expect(create).not.toHaveBeenCalled();
    expect(toast).toHaveBeenCalledWith(expect.objectContaining({ color: 'warning' }));
    // Invalid and touched: Ionic shows the field red with the error text
    expect(fixture.componentInstance.title.invalid).toBe(true);
    expect(fixture.componentInstance.title.touched).toBe(true);
    const title = (fixture.nativeElement as HTMLElement).querySelector('ion-input');
    expect(title?.classList).toContain('ng-invalid');
    expect(title?.errorText).toBe('Bitte gib einen Titel ein.');
  });
});
