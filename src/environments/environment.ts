// This file can be replaced during build by using the `fileReplacements` array.
// `ng build` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

import { supabaseConfig } from './supabase.config';

export const environment = {
  production: false,
  supabase: supabaseConfig,
  /** Shown in the settings (same as versionName in android/app/build.gradle). */
  version: '1.0',
};
