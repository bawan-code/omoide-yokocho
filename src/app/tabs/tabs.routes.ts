import type { Routes } from '@angular/router';

import { TabsPage } from './tabs.page';

export const routes: Routes = [
  {
    path: 'tabs',
    component: TabsPage,
    children: [
      {
        path: 'compass',
        loadComponent: () => import('../pages/compass/compass.page').then((m) => m.CompassPage),
      },
      {
        path: 'notes',
        loadComponent: () => import('../pages/notes/notes.page').then((m) => m.NotesPage),
      },
      {
        path: 'settings',
        loadComponent: () => import('../pages/settings/settings.page').then((m) => m.SettingsPage),
      },
      {
        path: '',
        redirectTo: '/tabs/compass',
        pathMatch: 'full',
      },
    ],
  },
  {
    path: '',
    redirectTo: '/tabs/compass',
    pathMatch: 'full',
  },
];
