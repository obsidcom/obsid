/**
 * Browser-side AI adapter. Components call these functions and never talk to an AI
 * provider directly. Provider selection and secrets live on the server
 * (lib/services/ai), so the frontend doesn't change when a real provider is connected.
 */
import type { AgentSpec, AiResult, AiTurn } from "@/lib/services/ai/types";
import { apiRequest, apiStream } from "./http";

export type { AgentSpec, AiMode, AiResult, AiTurn } from "@/lib/services/ai/types";

export const aiClient = {
  /** watchlist lets the server attach Finnhub quotes when the message mentions those symbols */
  chat: (messages: AiTurn[], agent?: AgentSpec, signal?: AbortSignal, watchlist?: string[]) =>
    apiRequest<AiReply>("/api/chat", { body: { messages, agent, watchlist }, signal, timeoutMs: 65000 }),
  runAgent: (agent: AgentSpec, task: string, signal?: AbortSignal, watchlist?: string[]) =>
    apiRequest<AiReply>("/api/agents/run", { body: { agent, task, watchlist }, signal, timeoutMs: 65000 }),
  /** Streaming chat: onDelta gets the text as it is written; resolves with the full reply. */
  chatStream: (messages: AiTurn[], agent: AgentSpec | undefined, o: StreamCallbacks) =>
    streamReply("/api/chat", { messages, agent, watchlist: o.watchlist, workspace: o.workspace || undefined, stream: true }, o),
  runAgentStream: (agent: AgentSpec, task: string, o: StreamCallbacks) =>
    streamReply("/api/agents/run", { agent, task, watchlist: o.watchlist, stream: true }, o),
  summarize: (text: string, signal?: AbortSignal) =>
    apiRequest<AiResult>("/api/summarize", { body: { text }, signal, timeoutMs: 65000 }),
};

export interface StreamCallbacks {
  onDelta: (fullTextSoFar: string) => void;
  /** called once the server says which mode (live or simulated) is answering */
  onMeta?: (meta: { mode: AiResult["mode"]; usedMarketData: boolean }) => void;
  signal?: AbortSignal;
  watchlist?: string[];
  /** the user's Workspace as text, sent only when "Use my workspace" is on */
  workspace?: string;
}

async function streamReply(path: string, body: unknown, o: StreamCallbacks): Promise<AiReply> {
  let text = "", mode: AiResult["mode"] = "live", provider = "", usedMarketData = false;
  await apiStream(path, {
    body, signal: o.signal,
    onEvent: (event, data) => {
      const d = data as Record<string, unknown>;
      if (event === "meta") { mode = d.mode as AiResult["mode"]; provider = String(d.provider ?? ""); usedMarketData = Boolean(d.usedMarketData); o.onMeta?.({ mode, usedMarketData }); }
      else if (event === "delta") { text += String(d.t ?? ""); o.onDelta(text); }
      else if (event === "done") { mode = d.mode as AiResult["mode"]; provider = String(d.provider ?? provider); }
    },
  });
  return { mode, provider, text: text.trim(), usedMarketData };
}

/** A reply plus whether live Finnhub data was included in its context. */
export type AiReply = AiResult & { usedMarketData?: boolean };

export interface ServiceStatus { provider: string; label: string; live: boolean }
export interface SystemStatus {
  ai: ServiceStatus;
  auth: ServiceStatus;
  data: ServiceStatus;
  market: ServiceStatus;
}

export const systemClient = {
  status: () => apiRequest<SystemStatus>("/api/system/status", { timeoutMs: 10000 }),
};
