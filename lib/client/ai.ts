/**
 * Browser-side AI adapter. Components call these functions and never talk to an AI
 * provider directly. Provider selection and secrets live on the server
 * (lib/services/ai), so the frontend doesn't change when a real provider is connected.
 */
import type { AgentSpec, AiResult, AiTurn } from "@/lib/services/ai/types";
import { apiRequest } from "./http";

export type { AgentSpec, AiMode, AiResult, AiTurn } from "@/lib/services/ai/types";

export const aiClient = {
  chat: (messages: AiTurn[], agent?: AgentSpec, signal?: AbortSignal) =>
    apiRequest<AiResult>("/api/chat", { body: { messages, agent }, signal, timeoutMs: 65000 }),
  runAgent: (agent: AgentSpec, task: string, signal?: AbortSignal) =>
    apiRequest<AiResult>("/api/agents/run", { body: { agent, task }, signal, timeoutMs: 60000 }),
  summarize: (text: string, signal?: AbortSignal) =>
    apiRequest<AiResult>("/api/summarize", { body: { text }, signal, timeoutMs: 65000 }),
};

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
