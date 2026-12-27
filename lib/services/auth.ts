/**
 * Authentication service contract (server side).
 *
 * Current implementation: DEMO. Sign-in and sign-up run through the browser adapter in
 * lib/client/auth.ts, which creates a local profile. No password is sent or stored.
 *
 * To connect a real provider later:
 *  1. Implement AuthService in a server module and expose it via app/api/auth/* routes.
 *  2. Keep sessions in HTTP-only cookies, never in localStorage.
 *  3. Swap the browser adapter (lib/client/auth.ts) for one that calls those routes.
 *  4. Protect /dashboard with middleware that checks the session.
 */
export interface Session { userId: string; name: string; email: string; expiresAt: string }

export interface AuthService {
  signIn(email: string, password: string): Promise<Session>;
  signUp(name: string, email: string, password: string): Promise<Session>;
  signOut(sessionId: string): Promise<void>;
  getSession(token: string): Promise<Session | null>;
}

import { supabaseEnabled } from "@/lib/supabase/config";

export const authService = supabaseEnabled
  ? ({ id: "supabase", label: "Supabase Auth", live: true } as const)
  : ({ id: "demo", label: "Demo profile (this browser)", live: false } as const);
