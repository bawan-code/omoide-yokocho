import { DOCUMENT } from '@angular/common';
import { effect, inject, Injectable } from '@angular/core';

import { SettingsService } from './settings.service';

/** Colour of the browser bar (PWA), same as the toolbar (docs/theme.md). */
const BAR_COLORS = { light: '#2E3A59', dark: '#1C1A2A' };

/**
 * Applies the manual dark mode from the settings:
 * the class `ion-palette-dark` on <html> switches all Ionic colours (see theme/variables.scss).
 * The Android status bar keeps light icons in both modes (SystemBars in capacitor.config.ts).
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly settings = inject(SettingsService);
  private readonly document = inject(DOCUMENT);

  constructor() {
    effect(() => this.apply(this.settings.darkMode()));
  }

  private apply(dark: boolean): void {
    this.document.documentElement.classList.toggle('ion-palette-dark', dark);
    this.document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', dark ? BAR_COLORS.dark : BAR_COLORS.light);
  }
}
