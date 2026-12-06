import "server-only";
import { createClient } from "@supabase/supabase-js";
import { supabaseUrl } from "./env";

/**
 * Full-access client for creating and removing dashboard accounts.
 * Uses SUPABASE_SECRET_KEY, which must never reach the browser.
 */
export function createAdminClient() {
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!supabaseUrl || !key) return null;
  return createClient(supabaseUrl, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

export const hasSecretKey = () => Boolean(process.env.SUPABASE_SECRET_KEY);
