"use client";
import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabaseAnonKey, supabaseEnabled, supabaseUrl } from "./config";

let client: SupabaseClient | null = null;

/** Browser Supabase client (session kept in cookies). Returns null in demo mode. */
export function getSupabase(): SupabaseClient | null {
  if (!supabaseEnabled) return null;
  client ??= createBrowserClient(supabaseUrl, supabaseAnonKey);
  return client;
}
