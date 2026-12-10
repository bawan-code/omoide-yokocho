import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';

import { TEST_NOTE } from '../../../testing/test-providers';
import type { LocatedNote } from '../../services/notes-store.service';

import { CompassComponent } from './compass.component';

const note = (id: string, distance: number | null, bearing: number | null): LocatedNote => ({
  note: { ...TEST_NOTE, id, title: `Notiz ${id}` },
  distance,
  bearing,
  unlocked: distance !== null && distance <= 25,
});

describe('CompassComponent', () => {
  let fixture: ComponentFixture<CompassComponent>;
  const element = (): HTMLElement => fixture.nativeElement as HTMLElement;

  beforeEach(() => {
    fixture = TestBed.createComponent(CompassComponent);
  });

  it('draws one dot per locked note with a known position', () => {
    fixture.componentRef.setInput('notes', [note('a', 18, 50), note('b', 140, 210), note('c', null, null)]);
    fixture.detectChanges();

    // a is unlocked and consumed by the lantern, c has no position
    expect(element().querySelectorAll('g.note')).toHaveLength(1);
    expect(element().textContent).not.toContain('18 m');
    expect(element().textContent).toContain('140 m');
  });

  it('shows the number of unlocked notes in the lantern instead of the needle', () => {
    fixture.componentRef.setInput('notes', [note('a', 140, 90)]);
    fixture.detectChanges();
    expect(element().querySelector('.needle-north')).not.toBeNull();
    expect(element().querySelector('.count')).toBeNull();

    fixture.componentRef.setInput('notes', [note('a', 140, 90), note('b', 12, 0), note('c', 20, 180)]);
    fixture.detectChanges();
    expect(element().querySelector('.needle-north')).toBeNull();
    expect(element().querySelector('.count')?.textContent?.trim()).toBe('2');
  });

  it('draws notes up to 1 km on the edge and hides notes further away', () => {
    fixture.componentRef.setInput('notes', [note('a', 800, 0), note('b', 1000, 90), note('c', 1001, 180)]);
    fixture.detectChanges();

    expect(element().querySelectorAll('g.note')).toHaveLength(2);
    expect(element().querySelectorAll('g.note.out-of-range')).toHaveLength(2);
    expect(element().querySelector('g.note[aria-label^="Notiz c"]')).toBeNull();
  });

  it('places a note straight ahead at the top of the dial', () => {
    fixture.componentRef.setInput('notes', [note('a', 500, 0)]);
    fixture.detectChanges();

    // 500 m (= compass range) to the north → top edge of the dial (x = 150, y = 150 - 128)
    const dot = element().querySelector('g.note') as SVGGElement;
    expect(dot.style.transform).toBe('translate(150px, 22px)');
  });

  it('turns the dial against the viewing direction', () => {
    fixture.componentRef.setInput('notes', []);
    fixture.componentRef.setInput('heading', 90);
    fixture.detectChanges();

    const dial = element().querySelector('svg > g');
    expect(dial?.getAttribute('transform')).toBe('rotate(-90 150 150)');
  });

  it('lights the lantern at a note and opens it when tapped', () => {
    const selected: string[] = [];
    fixture.componentInstance.noteSelected.subscribe((id) => selected.push(id));
    fixture.componentRef.setInput('notes', [note('a', 140, 90)]);
    fixture.detectChanges();
    const lantern = (): SVGGElement => element().querySelector('g.lantern') as SVGGElement;
    expect(lantern().classList).not.toContain('lit');

    fixture.componentRef.setInput('notes', [note('a', 140, 90), note('b', 12, 0)]);
    fixture.detectChanges();
    expect(lantern().classList).toContain('lit');
    lantern().dispatchEvent(new MouseEvent('click'));
    expect(selected).toEqual(['b']);
  });

  it('shows the distance scale only when wanted', () => {
    fixture.componentRef.setInput('notes', []);
    fixture.detectChanges();
    expect(element().querySelector('.legend')).not.toBeNull();

    fixture.componentRef.setInput('showLegend', false);
    fixture.detectChanges();
    expect(element().querySelector('.legend')).toBeNull();
  });

  it('counts a just left memory only once its light has arrived', () => {
    let arrived = 0;
    fixture.componentInstance.arrived.subscribe(() => arrived++);
    fixture.componentRef.setInput('notes', [note('a', 5, 0), note('new', 0, 0)]);
    fixture.componentRef.setInput('arrivingId', 'new');
    fixture.detectChanges();
    expect(element().querySelector('.count')?.textContent?.trim()).toBe('1');

    // No animation possible in the test environment: the light lands right away
    fixture.componentInstance.playArrival({ x: 300, y: 600 });
    expect(arrived).toBe(1);

    fixture.componentRef.setInput('arrivingId', null);
    fixture.detectChanges();
    expect(element().querySelector('.count')?.textContent?.trim()).toBe('2');
  });

  it('emits the id of a tapped note', () => {
    const selected: string[] = [];
    fixture.componentRef.setInput('notes', [note('a', 100, 90)]);
    fixture.componentInstance.noteSelected.subscribe((id) => selected.push(id));
    fixture.detectChanges();

    (element().querySelector('g.note') as SVGGElement).dispatchEvent(new MouseEvent('click'));
    expect(selected).toEqual(['a']);
  });
});
