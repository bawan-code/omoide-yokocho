import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonButton, IonContent, IonFab, IonFabButton, IonHeader, IonIcon, IonTitle, IonToolbar } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add } from 'ionicons/icons';

import { NotesStore } from '../../services/notes-store.service';
import { SettingsService } from '../../services/settings.service';

@Component({
  selector: 'app-compass',
  templateUrl: 'compass.page.html',
  styleUrls: ['compass.page.scss'],
  imports: [RouterLink, IonHeader, IonToolbar, IonTitle, IonContent, IonFab, IonFabButton, IonIcon, IonButton],
})
export class CompassPage {
  protected readonly store = inject(NotesStore);
  protected readonly settings = inject(SettingsService);

  constructor() {
    addIcons({ add });
  }
}
