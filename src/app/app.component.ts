import { Component, inject } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular';

import { HeadingService } from './services/heading.service';
import { LocationService } from './services/location.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [IonApp, IonRouterOutlet],
})
export class AppComponent {
  constructor() {
    // Position and viewing direction are needed on several pages, so they run app-wide
    void inject(LocationService).start();
    inject(HeadingService).start();
  }
}
