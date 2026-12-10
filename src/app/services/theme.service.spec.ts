import { TestBed } from '@angular/core/testing';

import { testProviders } from '../../testing/test-providers';

import { SettingsService } from './settings.service';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  it('switches the dark palette on <html> with the setting', async () => {
    TestBed.configureTestingModule({ providers: testProviders });
    const settings = TestBed.inject(SettingsService);
    TestBed.inject(ThemeService);
    await settings.ready;
    const html = document.documentElement;

    await settings.setDarkMode(true);
    TestBed.tick();
    expect(html.classList.contains('ion-palette-dark')).toBe(true);

    await settings.setDarkMode(false);
    TestBed.tick();
    expect(html.classList.contains('ion-palette-dark')).toBe(false);
  });
});
