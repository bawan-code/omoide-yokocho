import { Component, inject } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular';

import { HeadingService } from './services/heading.service';
import { LocationService } from './services/location.service';
import { NotificationService } from './services/notification.service';
import { ProximityService } from './services/proximity.service';
import { ThemeService } from './services/theme.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [IonApp, IonRouterOutlet],
})
export class AppComponent {
  constructor() {
    // Dark mode, position, viewing direction, vibration and notifications run app-wide, not per page
    inject(ThemeService);
    void inject(LocationService).start();
    inject(HeadingService).start();
    void inject(NotificationService).start();
    void inject(ProximityService).start();
  }
}
