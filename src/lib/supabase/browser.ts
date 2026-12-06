"use client";

import { createBrowserClient } from "@supabase/ssr";
import { supabaseKey, supabaseUrl } from "./env";

/** Browser client for the dashboard: signs in and uploads photos straight to storage. */
export function createBrowserSupabase() {
  return createBrowserClient(supabaseUrl, supabaseKey);
}
