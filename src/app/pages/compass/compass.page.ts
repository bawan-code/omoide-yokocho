import { DecimalPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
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
import { add, lockClosed, lockOpen, navigate, pulse } from 'ionicons/icons';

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

  constructor() {
    addIcons({ add, lockClosed, lockOpen, navigate, pulse });
  }

  openNote(id: string): void {
    void this.nav.navigateForward(['/note', id]);
  }
}
