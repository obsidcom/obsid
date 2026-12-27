/**
 * Database service contract (server side).
 *
 * Current implementation: browser storage via lib/client/storage.ts (DEMO).
 * Each collection maps 1:1 to a slice of the client store, so a real database is added by:
 *  1. Implementing Repository<T> for each collection in server route handlers.
 *  2. Swapping the browser DataAdapter for an API-backed adapter. Components don't change.
 */
import type { Agent, AgentRun } from "@/lib/data/agents";

export interface Repository<T extends { id: string }> {
  list(userId: string): Promise<T[]>;
  get(userId: string, id: string): Promise<T | null>;
  upsert(userId: string, item: T): Promise<T>;
  remove(userId: string, id: string): Promise<void>;
}

export interface Database {
  agents: Repository<Agent>;
  runs: Repository<AgentRun>;
  // tasks, projects, workflows, docs, holdings and preferences follow the same shape.
}

import { supabaseEnabled } from "@/lib/supabase/config";

/** With Supabase configured, a signed-in user's workspace syncs to the user_state table. */
export const dataService = supabaseEnabled
  ? ({ id: "supabase", label: "Supabase (synced when signed in)", live: true } as const)
  : ({ id: "browser", label: "Browser storage (this device)", live: false } as const);
