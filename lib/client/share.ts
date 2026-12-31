import { apiRequest } from "./http";

export interface ShareInput { title: string; text: string; source: string; mode: "live" | "simulated" }
export interface ShareResult { id: string; path: string; durable: boolean; ttlDays: number }

export const shareClient = {
  create: (input: ShareInput) => apiRequest<ShareResult>("/api/share", { body: input, timeoutMs: 15000 }),
};
