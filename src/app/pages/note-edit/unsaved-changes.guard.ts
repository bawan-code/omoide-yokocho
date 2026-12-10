import type { CanDeactivateFn } from '@angular/router';

import type { NoteEditPage } from './note-edit.page';

/** Leaving the edit page (back arrow, Android back button): ask first if something was entered. */
export const unsavedChangesGuard: CanDeactivateFn<NoteEditPage> = (page) => page.confirmLeave();
