import { supabaseConfig } from './supabase.config';

export const environment = {
  production: true,
  supabase: supabaseConfig,
  /** Shown in the settings (same as versionName in android/app/build.gradle). */
  version: '1.0',
};
