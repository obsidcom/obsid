/**
 * Browser-side AI adapter. Components call these functions and never talk to an AI
 * provider directly. Provider selection and secrets live on the server
 * (lib/services/ai), so the frontend doesn't change when a real provider is connected.
 */
import type { AgentSpec, AiResult, AiTurn } from "@/lib/services/ai/types";
import { apiRequest } from "./http";

export type { AgentSpec, AiMode, AiResult, AiTurn } from "@/lib/services/ai/types";

export const aiClient = {
  /** watchlist lets the server attach Finnhub quotes when the message mentions those symbols */
  chat: (messages: AiTurn[], agent?: AgentSpec, signal?: AbortSignal, watchlist?: string[]) =>
    apiRequest<AiReply>("/api/chat", { body: { messages, agent, watchlist }, signal, timeoutMs: 65000 }),
  runAgent: (agent: AgentSpec, task: string, signal?: AbortSignal, watchlist?: string[]) =>
    apiRequest<AiReply>("/api/agents/run", { body: { agent, task, watchlist }, signal, timeoutMs: 65000 }),
  summarize: (text: string, signal?: AbortSignal) =>
    apiRequest<AiResult>("/api/summarize", { body: { text }, signal, timeoutMs: 65000 }),
};

/** A reply plus whether live Finnhub data was included in its context. */
export type AiReply = AiResult & { usedMarketData?: boolean };

export interface ServiceStatus { provider: string; label: string; live: boolean }
export interface SystemStatus {
  ai: ServiceStatus;
  auth: ServiceStatus;
  data: ServiceStatus;
  market: ServiceStatus;
  integrations: { key: string; name: string; connected: boolean }[];
}

export const systemClient = {
  status: () => apiRequest<SystemStatus>("/api/system/status", { timeoutMs: 10000 }),
};
