import { Injectable } from '@angular/core';
import type { SupabaseClient } from '@supabase/supabase-js';
import { createClient } from '@supabase/supabase-js';

import { environment } from '../../environments/environment';

/** Provides one shared Supabase client for the whole app. */
@Injectable({ providedIn: 'root' })
export class SupabaseService {
  readonly client: SupabaseClient;

  constructor() {
    const { url, anonKey } = environment.supabase;
    if (!url || !anonKey) {
      console.error('Supabase credentials missing. Add them to .env and restart the app.');
    }
    this.client = createClient(url, anonKey, {
      // No Supabase Auth is used (simulated login), so no session handling is needed.
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
  }
}
