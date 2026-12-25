import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let cached: SupabaseClient | null = null;

/**
 * Server-only Supabase client using the service-role key.
 * Never import this from a client component — the key must never reach the browser.
 */
export function getServiceClient(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  if (!cached) {
    cached = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { headers: { 'X-Client-Info': 'sakshi-xmas-server' } },
    });
  }
  return cached;
}

export const SUPABASE_TABLES = {
  submissions: 'submissions',
  answers: 'question_answers',
  feedback: 'section_feedback',
  games: 'game_activity',
} as const;
