import { apiRequest } from "./http";
import type { Quote, SymbolMatch } from "@/lib/services/market";

export type { Quote, SymbolMatch };

export const marketClient = {
  quotes: (symbols: string[], signal?: AbortSignal) =>
    apiRequest<{ quotes: Quote[]; missing: string[] }>(`/api/market/quotes?symbols=${encodeURIComponent(symbols.join(","))}`, { signal, timeoutMs: 20000 }),
  search: (q: string, signal?: AbortSignal) => apiRequest<SymbolMatch[]>(`/api/market/search?q=${encodeURIComponent(q)}`, { signal, timeoutMs: 15000 }),
};
