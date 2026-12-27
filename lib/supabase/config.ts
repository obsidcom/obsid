/**
 * Supabase settings. Both values are PUBLIC by design (the anon / publishable key only
 * grants what Row Level Security allows), so they use the NEXT_PUBLIC_ prefix.
 * The service_role / secret key is never used by this app and must never be added here.
 */
export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** True when both values are set. Without them the app stays in demo mode. */
export const supabaseEnabled = Boolean(supabaseUrl && supabaseAnonKey);
