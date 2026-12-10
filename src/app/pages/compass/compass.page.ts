import { DecimalPipe } from '@angular/common';
import { Component, computed, effect, ElementRef, inject, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import {
  IonButton,
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonIcon,
  IonSpinner,
  IonText,
  IonTitle,
  IonToolbar,
  NavController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, compassOutline, lockClosed, lockOpen, navigate, pulse } from 'ionicons/icons';

import { CompassComponent } from '../../components/compass/compass.component';
import { HeadingService } from '../../services/heading.service';
import { LocationService } from '../../services/location.service';
import { NotesStore } from '../../services/notes-store.service';
import { ProximityService } from '../../services/proximity.service';
import { SettingsService } from '../../services/settings.service';
import { compassDirection, formatDistance, UNLOCK_RADIUS_M } from '../../utils/geo';

@Component({
  selector: 'app-compass',
  templateUrl: 'compass.page.html',
  styleUrls: ['compass.page.scss'],
  imports: [
    DecimalPipe,
    RouterLink,
    CompassComponent,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonFab,
    IonFabButton,
    IonIcon,
    IonButton,
    IonSpinner,
    IonText,
  ],
})
export class CompassPage {
  protected readonly store = inject(NotesStore);
  protected readonly settings = inject(SettingsService);
  protected readonly location = inject(LocationService);
  protected readonly headingService = inject(HeadingService);
  protected readonly proximity = inject(ProximityService);
  private readonly nav = inject(NavController);

  protected readonly unlockRadius = UNLOCK_RADIUS_M;
  protected readonly formatDistance = formatDistance;
  protected readonly headingLabel = computed(() => {
    const heading = Math.round(this.headingService.heading()) % 360;
    return `${heading}° ${compassDirection(heading)}`;
  });

  /** Notes the user is at, closest first. Several of them can be swiped through. A just left one appears once its light is in the lantern. */
  protected readonly unlockedNotes = computed(() =>
    this.store
      .located()
      .filter((item) => item.unlocked && item.note.id !== this.store.arrival())
      .sort((a, b) => a.distance! - b.distance!),
  );

  private readonly dial = viewChild<CompassComponent>('dial');
  private readonly fab = viewChild('fab', { read: ElementRef });
  private readonly carousel = viewChild<ElementRef<HTMLElement>>('carousel');
  /** Card shown in the carousel (for the dots below it). */
  protected readonly activeSlide = signal(0);

  constructor() {
    addIcons({ add, compassOutline, lockClosed, lockOpen, navigate, pulse });
    // Fewer cards than before (a note was left): keep the dot on an existing card
    effect(() => {
      const last = Math.max(this.unlockedNotes().length - 1, 0);
      if (this.activeSlide() > last) this.activeSlide.set(last);
    });
  }

  /** Back on the compass after leaving a memory: its light flies from the + button into the lantern. */
  ionViewDidEnter(): void {
    if (!this.store.arrival()) return;
    const dial = this.dial();
    const fab = this.fab()?.nativeElement as HTMLElement | undefined;
    if (!dial || !fab) {
      this.store.clearArrival();
      return;
    }
    const box = fab.getBoundingClientRect();
    dial.playArrival({ x: box.left + box.width / 2, y: box.top + box.height / 2 });
  }

  /** The light is in the lantern: count the memory, show its card and vibrate softly (if vibration is on). */
  async onArrived(): Promise<void> {
    const id = this.store.arrival();
    this.store.clearArrival();
    // Its card has just been added to the carousel: show it (after the next render)
    setTimeout(() => {
      const carousel = this.carousel()?.nativeElement;
      const index = this.unlockedNotes().findIndex((item) => item.note.id === id);
      if (carousel && index >= 0) this.showSlide(carousel, index);
    }, 50);
    if (!this.settings.vibration()) return;
    try {
      await Haptics.impact({ style: ImpactStyle.Medium });
    } catch {
      // No vibration available (e.g. desktop browser)
    }
  }

  /** Swiping: the card closest to the middle is the active one. */
  onCarouselScroll(carousel: HTMLElement): void {
    const width = this.slideWidth(carousel);
    if (width > 0) this.activeSlide.set(Math.round(carousel.scrollLeft / width));
  }

  /** Tapping a dot scrolls to its card. */
  showSlide(carousel: HTMLElement, index: number): void {
    carousel.scrollTo({ left: index * this.slideWidth(carousel), behavior: 'smooth' });
  }

  /** Width of one card in the carousel (one card fills the carousel). */
  private slideWidth(carousel: HTMLElement): number {
    return (carousel.firstElementChild as HTMLElement | null)?.offsetWidth ?? 0;
  }

  openNote(id: string): void {
    void this.nav.navigateForward(['/note', id]);
  }
}
