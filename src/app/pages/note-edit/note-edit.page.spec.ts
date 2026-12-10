import { TestBed } from '@angular/core/testing';
import { AlertController, ToastController } from '@ionic/angular';

import type { FakeLocationService } from '../../../testing/test-providers';
import { AT_TEST_NOTE, testProviders } from '../../../testing/test-providers';
import { LocationService } from '../../services/location.service';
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

  /** Alert that answers with the given role (button) when it is closed. */
  function answerAlerts(role: string) {
    return vi
      .spyOn(TestBed.inject(AlertController), 'create')
      .mockResolvedValue({ present: async () => undefined, onDidDismiss: async () => ({ role }) } as never);
  }

  it('leaves without asking when nothing was entered', async () => {
    const alert = answerAlerts('cancel');
    const fixture = TestBed.createComponent(NoteEditPage);
    fixture.detectChanges();

    expect(await fixture.componentInstance.confirmLeave()).toBe(true);
    expect(alert).not.toHaveBeenCalled();
  });

  it('asks before throwing away what was entered', async () => {
    const fixture = TestBed.createComponent(NoteEditPage);
    fixture.detectChanges();
    fixture.componentInstance.title.setValue('Erster Schnee');
    fixture.componentInstance.title.markAsDirty();

    answerAlerts('cancel');
    expect(await fixture.componentInstance.confirmLeave()).toBe(false);
    answerAlerts('destructive');
    expect(await fixture.componentInstance.confirmLeave()).toBe(true);
  });

  it('asks before leaving a memory with an imprecise position', async () => {
    const create = vi.spyOn(TestBed.inject(NotesStore), 'create');
    vi.spyOn(TestBed.inject(ToastController), 'create').mockResolvedValue({
      present: async () => undefined,
    } as HTMLIonToastElement);
    const location = TestBed.inject(LocationService) as unknown as FakeLocationService;
    location.position.set({ ...AT_TEST_NOTE, accuracy: 60 });
    const alert = answerAlerts('cancel'); // "Warten"
    const fixture = TestBed.createComponent(NoteEditPage);
    fixture.detectChanges();
    fixture.componentInstance.title.setValue('Erster Schnee');

    await fixture.componentInstance.save();

    expect(alert).toHaveBeenCalledWith(expect.objectContaining({ header: 'Standort ungenau' }));
    expect(create).not.toHaveBeenCalled();
  });
});
