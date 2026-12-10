import { DecimalPipe } from '@angular/common';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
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

  /** Notes the user is at, closest first. Several of them can be swiped through. */
  protected readonly unlockedNotes = computed(() =>
    this.store
      .located()
      .filter((item) => item.unlocked)
      .sort((a, b) => a.distance! - b.distance!),
  );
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

  /** Swiping: the card closest to the middle is the active one. */
  onCarouselScroll(carousel: HTMLElement): void {
    const width = this.slideWidth(carousel);
    if (width > 0) this.activeSlide.set(Math.round(carousel.scrollLeft / width));
  }

  /** Tapping a dot scrolls to its card. */
  showSlide(carousel: HTMLElement, index: number): void {
    carousel.scrollTo({ left: index * this.slideWidth(carousel), behavior: 'smooth' });
  }

  /** Width of one card in the carousel (narrower than the carousel, so the next card peeks in). */
  private slideWidth(carousel: HTMLElement): number {
    return (carousel.firstElementChild as HTMLElement | null)?.offsetWidth ?? 0;
  }

  openNote(id: string): void {
    void this.nav.navigateForward(['/note', id]);
  }
}
