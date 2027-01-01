"use client";

/**
 * Client-side app store.
 * State is persisted through a DataAdapter (lib/client/storage.ts). The demo adapter uses
 * localStorage; an API-backed adapter can replace it without changing components.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { seedAgents, type Agent, type AgentRun } from "@/lib/data/agents";
import { isSample, type Holding } from "@/lib/data/finance";
import type { User as SupabaseUser } from "@supabase/supabase-js";
import { userFrom } from "@/lib/client/auth";
import { localStorageAdapter } from "@/lib/client/storage";
import { getSupabase } from "@/lib/supabase/client";
import { uid } from "@/lib/utils";

export interface User { name: string; email: string; joinedAt: string }
export interface ChatMessage { id: string; role: "user" | "assistant"; content: string; mode?: "live" | "simulated"; agentId?: string; createdAt: string; /** live Finnhub data was in this reply's context */ usedMarketData?: boolean; /** the user's Workspace was in this reply's context */ usedWorkspace?: boolean }
export interface Conversation { id: string; title: string; agentId: string | null; messages: ChatMessage[]; createdAt: string; updatedAt: string; pinned?: boolean }
export interface Task { id: string; title: string; done: boolean; priority: "low" | "normal" | "high"; projectId?: string; createdAt: string; /** where the task came from, e.g. "Atlas run" */ source?: string }
export interface Project { id: string; name: string; description: string; createdAt: string }
export interface Workflow { id: string; name: string; steps: string[]; enabled: boolean; createdAt: string }
export interface Doc { id: string; title: string; content: string; updatedAt: string; summary?: { text: string; mode: "live" | "simulated" }; /** where the document came from, e.g. "Saved from Assistant" */ source?: string }
export type { Holding };
export interface Activity { id: string; text: string; at: string }

export interface Prefs {
  glow: boolean;
  motion: "system" | "reduced";
  startPage: "overview" | "assistant" | "agents" | "workspace";
  /** write the daily brief automatically the first time OBSID is opened each day */
  autoBrief: boolean;
  language: "en" | "id";
  notifications: { product: boolean; agents: boolean; insights: boolean; security: boolean };
}

export interface State {
  user: User | null;
  prefs: Prefs;
  agents: Agent[];
  runs: AgentRun[];
  conversations: Conversation[];
  activeConversationId: string | null;
  tasks: Task[];
  projects: Project[];
  workflows: Workflow[];
  docs: Doc[];
  holdings: Holding[];
  activity: Activity[];
  notifyRequests: string[];
  /** Ticker symbols shown in Finance → Markets */
  watchlist: string[];
}

// "nexora:v1" is the key used before the brand was renamed to OBSID; data saved there is still loaded.
const storage = localStorageAdapter<State>("obsid:v1", ["nexora:v1"]);

const iso = () => new Date().toISOString();

export const initialState = (): State => {
  return {
    user: null,
    prefs: {
      glow: true,
      motion: "system",
      startPage: "overview",
      autoBrief: false,
      language: "en",
      notifications: { product: true, agents: true, insights: false, security: true },
    },
    agents: seedAgents,
    runs: [],
    conversations: [],
    activeConversationId: null,
    tasks: [],
    projects: [],
    workflows: [],
    docs: [],
    holdings: [],
    activity: [{ id: uid("act"), text: "Workspace created", at: iso() }],
    notifyRequests: [],
    watchlist: ["SPY", "QQQ", "AAPL", "MSFT", "NVDA"],
  };
};

type Legacy = Partial<State> & { chat?: ChatMessage[]; chatAgentId?: string | null };

/** Earlier versions kept a single `chat` array; turn it into the first conversation. */
function conversationsFrom(parsed: Legacy, mode: (m?: string) => "live" | "simulated") {
  const fix = (ms: ChatMessage[]) => ms.filter((m) => (m.mode as string) !== "error").map((m) => (m.role === "assistant" ? { ...m, mode: mode(m.mode) } : m));
  if (parsed.conversations) {
    // Repair titles saved by an earlier build that dropped the letter "s"
    const repair = (c: Conversation) => {
      const first = c.messages.find((m) => m.role === "user")?.content;
      if (!first) return c.title;
      const good = titleFrom(first);
      return c.title === good.replace(/s+/g, " ").replace(/ +/g, " ").trim() || c.title === good.replace(/s+/g, " ") ? good : c.title;
    };
    return { conversations: parsed.conversations.map((c) => ({ ...c, title: repair(c), messages: fix(c.messages) })), activeConversationId: parsed.activeConversationId ?? null };
  }
  const legacy = fix(parsed.chat ?? []);
  if (!legacy.length) return { conversations: [], activeConversationId: null };
  const id = uid("cnv");
  const first = legacy.find((m) => m.role === "user")?.content ?? "Conversation";
  return {
    conversations: [{ id, title: titleFrom(first), agentId: parsed.chatAgentId ?? null, messages: legacy, createdAt: legacy[0].createdAt, updatedAt: legacy[legacy.length - 1].createdAt }],
    activeConversationId: id,
  };
}

export function titleFrom(text: string) {
  const t = text.replace(/\s+/g, " ").trim();
  return t.length > 48 ? `${t.slice(0, 46).trimEnd()}…` : t || "New conversation";
}

/** Merge stored state over defaults and upgrade values written by earlier versions. */
function migrate(parsed: Legacy): State {
  const base = initialState();
  const mode = (m?: string) => (m === "live" ? ("live" as const) : ("simulated" as const));
  return {
    ...base,
    ...parsed,
    prefs: { ...base.prefs, ...parsed.prefs, notifications: { ...base.prefs.notifications, ...parsed.prefs?.notifications } },
    ...conversationsFrom(parsed, mode),
    runs: (parsed.runs ?? []).map((r) => ({ ...r, mode: mode(r.mode) })),
    // earlier versions pre-filled a sample portfolio; it's removed so only real entries remain
    holdings: (parsed.holdings ?? []).filter((h) => !isSample(h)),
    docs: (parsed.docs ?? base.docs).map((d) => (d.summary ? { ...d, summary: { ...d.summary, mode: mode(d.summary.mode) } } : d)),
  };
}

interface Ctx {
  state: State;
  ready: boolean;
  update: (fn: (s: State) => State) => void;
  log: (text: string) => void;
  reset: () => void;
}

const StoreContext = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>(initialState);
  const [ready, setReady] = useState(false);
  const loaded = useRef(false);
  // Cloud sync (Supabase): the signed-in user's id, and whether their row has been pulled yet
  const cloudUser = useRef<string | null>(null);
  const cloudReady = useRef(false);
  const pushTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const parsed = storage.load();
    if (parsed) setState(migrate(parsed));
    loaded.current = true;
    setReady(true);
  }, []);

  // With Supabase configured, the account is the source of truth for the workspace
  useEffect(() => {
    const sb = getSupabase();
    if (!sb) return;
    let active = true;
    const pull = async (u: SupabaseUser) => {
      cloudUser.current = u.id;
      cloudReady.current = false;
      const { data, error } = await sb.from("user_state").select("data").eq("user_id", u.id).maybeSingle();
      if (!active || cloudUser.current !== u.id) return;
      const profile = userFrom(u);
      if (!error && data?.data) {
        const saved = data.data as Legacy;
        setState({ ...migrate(saved), user: { ...profile, name: saved.user?.name || profile.name } });
      } else {
        // First sign-in on this account: keep the current workspace and upload it
        setState((s) => ({ ...s, user: { ...profile, name: s.user?.email === profile.email ? s.user.name : profile.name } }));
      }
      cloudReady.current = !error;
    };
    sb.auth.getUser().then(({ data }) => {
      if (!active) return;
      if (data.user) void pull(data.user);
      else setState((s) => (s.user ? { ...s, user: null } : s));
    });
    const { data: sub } = sb.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" && session && session.user.id !== cloudUser.current) {
        const u = session.user;
        setTimeout(() => void pull(u), 0); // never await Supabase calls inside this callback
      } else if (event === "SIGNED_OUT") {
        cloudUser.current = null;
        cloudReady.current = false;
        setState(initialState()); // don't leave the previous account's workspace on this device
      }
    });
    return () => { active = false; sub.subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    storage.save(state);
    const sb = getSupabase();
    const id = cloudUser.current;
    if (!sb || !id || !cloudReady.current) return;
    if (pushTimer.current) clearTimeout(pushTimer.current);
    pushTimer.current = setTimeout(() => {
      void sb.from("user_state").upsert({ user_id: id, data: state, updated_at: new Date().toISOString() });
    }, 900);
  }, [state]);

  // Apply appearance preferences to <html>
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.glow = state.prefs.glow ? "on" : "off";
    root.dataset.motion = state.prefs.motion;
  }, [state.prefs.glow, state.prefs.motion]);

  const update = useCallback((fn: (s: State) => State) => setState((s) => fn(s)), []);
  const log = useCallback(
    (text: string) => setState((s) => ({ ...s, activity: [{ id: uid("act"), text, at: iso() }, ...s.activity].slice(0, 40) })),
    [],
  );
  const reset = useCallback(() => setState(initialState()), []);

  const value = useMemo(() => ({ state, ready, update, log, reset }), [state, ready, update, log, reset]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside <StoreProvider>");
  return ctx;
}
