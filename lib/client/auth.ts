/**
 * Browser auth adapter. The demo implementation validates input and returns a local
 * profile; the password is discarded immediately. A real adapter would POST to
 * /api/auth/* and rely on an HTTP-only session cookie set by the server.
 */
import { getSupabase } from "@/lib/supabase/client";
import { supabaseEnabled } from "@/lib/supabase/config";
import { isEmail } from "@/lib/utils";

export interface AuthUser { name: string; email: string; joinedAt: string }

export interface AuthAdapter {
  readonly id: string;
  readonly live: boolean;
  signIn(email: string, password: string): Promise<AuthUser>;
  signUp(name: string, email: string, password: string): Promise<AuthUser>;
  signOut(): Promise<void>;
  /** change the signed-in account's password */
  updatePassword(password: string): Promise<void>;
}

export class AuthError extends Error {
  constructor(message: string, readonly kind: "error" | "confirm" = "error") { super(message); this.name = "AuthError"; }
}

const nameFromEmail = (email: string) =>
  email.split("@")[0].replace(/[._-]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

export const demoAuthAdapter: AuthAdapter = {
  id: "demo",
  live: false,
  async signIn(email, password) {
    await new Promise((r) => setTimeout(r, 500));
    if (!isEmail(email) || password.length < 8) throw new AuthError("Email or password is not valid.");
    return { name: nameFromEmail(email.trim()), email: email.trim(), joinedAt: new Date().toISOString() };
  },
  async signUp(name, email, password) {
    await new Promise((r) => setTimeout(r, 600));
    if (name.trim().length < 2 || !isEmail(email) || password.length < 8) throw new AuthError("Please check the details and try again.");
    return { name: name.trim(), email: email.trim(), joinedAt: new Date().toISOString() };
  },
  async signOut() {},
  async updatePassword() { throw new AuthError("There is no account to update."); },
};

/** Real accounts through Supabase Auth. The session lives in cookies managed by @supabase/ssr. */
export const supabaseAuthAdapter: AuthAdapter = {
  id: "supabase",
  live: true,
  async signIn(email, password) {
    const sb = getSupabase();
    if (!sb) throw new AuthError("Sign-in is not configured.");
    const { data, error } = await sb.auth.signInWithPassword({ email: email.trim(), password });
    if (error || !data.user) throw new AuthError(/confirm/i.test(error?.message ?? "") ? "Please confirm your email first. Check your inbox." : "Email or password is incorrect.");
    return userFrom(data.user);
  },
  async signUp(name, email, password) {
    const sb = getSupabase();
    if (!sb) throw new AuthError("Sign-up is not configured.");
    const { data, error } = await sb.auth.signUp({ email: email.trim(), password, options: { data: { name: name.trim() } } });
    if (error || !data.user) throw new AuthError(error?.message ?? "Could not create the account. Please try again.");
    if (!data.session) throw new AuthError("Account created. Check your email to confirm it, then sign in.", "confirm");
    return userFrom(data.user);
  },
  async signOut() {
    await getSupabase()?.auth.signOut();
  },
  async updatePassword(password) {
    const sb = getSupabase();
    if (!sb) throw new AuthError("Accounts are not configured.");
    const { error } = await sb.auth.updateUser({ password });
    if (error) throw new AuthError(error.message);
  },
};

export function userFrom(u: { email?: string; created_at: string; user_metadata?: Record<string, unknown> }): AuthUser {
  const email = u.email ?? "";
  const meta = u.user_metadata?.name;
  return { name: typeof meta === "string" && meta ? meta : nameFromEmail(email), email, joinedAt: u.created_at };
}

/** The active adapter: Supabase when it is configured, otherwise the local demo profile. */
export const auth: AuthAdapter = supabaseEnabled ? supabaseAuthAdapter : demoAuthAdapter;
