import type { Routes } from '@angular/router';

import { unsavedChangesGuard } from './pages/note-edit/unsaved-changes.guard';

export const routes: Routes = [
  // Sub-pages without tab bar, opened from the tabs
  {
    path: 'note/new',
    loadComponent: () => import('./pages/note-edit/note-edit.page').then((m) => m.NoteEditPage),
    canDeactivate: [unsavedChangesGuard],
  },
  {
    path: 'note/:id/edit',
    loadComponent: () => import('./pages/note-edit/note-edit.page').then((m) => m.NoteEditPage),
    canDeactivate: [unsavedChangesGuard],
  },
  {
    path: 'note/:id',
    loadComponent: () => import('./pages/note-detail/note-detail.page').then((m) => m.NoteDetailPage),
  },
  // Tabs: Kompass, Meine Erinnerungen, Einstellungen
  {
    path: '',
    loadChildren: () => import('./tabs/tabs.routes').then((m) => m.routes),
  },
];
