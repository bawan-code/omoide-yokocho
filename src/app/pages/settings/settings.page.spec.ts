import { TestBed } from '@angular/core/testing';

import { testProviders } from '../../../testing/test-providers';

import { SettingsPage } from './settings.page';

describe('SettingsPage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SettingsPage],
      providers: testProviders,
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(SettingsPage);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});
