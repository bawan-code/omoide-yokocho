import { TestBed } from '@angular/core/testing';

import { testProviders } from '../../../testing/test-providers';

import { CompassPage } from './compass.page';

describe('CompassPage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CompassPage],
      providers: testProviders,
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(CompassPage);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});
