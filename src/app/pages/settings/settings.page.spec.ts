import { TestBed } from '@angular/core/testing';
import { ToastController } from '@ionic/angular';

import { testProviders } from '../../../testing/test-providers';
import { SettingsService } from '../../services/settings.service';

import { SettingsPage } from './settings.page';

describe('SettingsPage', () => {
  let settings: SettingsService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SettingsPage],
      providers: testProviders,
    }).compileComponents();
    settings = TestBed.inject(SettingsService);
    await settings.ready;
    await settings.setUsername('tester');
    vi.spyOn(TestBed.inject(ToastController), 'create').mockResolvedValue({
      present: async () => undefined,
    } as HTMLIonToastElement);
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(SettingsPage);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('keeps the previous username when the new one is invalid', async () => {
    const fixture = TestBed.createComponent(SettingsPage);
    fixture.detectChanges();
    await fixture.whenStable(); // stored name filled in

    fixture.componentInstance.startChangingUser();
    fixture.componentInstance.username.setValue('bawan mahmud');
    await fixture.componentInstance.saveUsername();
    fixture.detectChanges();

    expect(settings.username()).toBe('tester');
    const input = (fixture.nativeElement as HTMLElement).querySelector('ion-input');
    expect(fixture.componentInstance.username.touched).toBe(true);
    expect(input?.classList).toContain('ng-invalid');
    expect(input?.errorText).toContain('Angemeldet bleibt «tester».');
  });

  it('saves a valid username', async () => {
    const fixture = TestBed.createComponent(SettingsPage);
    fixture.detectChanges();
    await fixture.whenStable(); // stored name filled in

    fixture.componentInstance.startChangingUser();
    fixture.componentInstance.username.setValue('  bawan  ');
    await fixture.componentInstance.saveUsername();
    fixture.detectChanges();

    expect(settings.username()).toBe('bawan');
    expect(fixture.componentInstance.username.valid).toBe(true);
  });

  it('shows who is signed in and opens the name field only for changing the user', async () => {
    const fixture = TestBed.createComponent(SettingsPage);
    fixture.detectChanges();
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelector('.profile .memory-title')?.textContent?.trim()).toBe('tester');
    expect(element.querySelector('.profile .memory-meta')?.textContent).toContain('Angemeldet');
    expect(element.querySelector('ion-input')).toBeNull();

    fixture.componentInstance.startChangingUser();
    fixture.detectChanges();
    expect(element.querySelector('ion-input')).not.toBeNull();

    fixture.componentInstance.cancelChangingUser();
    fixture.detectChanges();
    expect(element.querySelector('ion-input')).toBeNull();
    expect(settings.username()).toBe('tester');
  });
});
