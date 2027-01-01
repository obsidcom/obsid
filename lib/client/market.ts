import { apiRequest } from "./http";
import type { MarketStatus, NewsItem, Quote, SymbolMatch, SymbolMetrics } from "@/lib/services/market";

export type { MarketStatus, NewsItem, Quote, SymbolMatch, SymbolMetrics };

export const marketClient = {
  quotes: (symbols: string[], signal?: AbortSignal) =>
    apiRequest<{ quotes: Quote[]; missing: string[] }>(`/api/market/quotes?symbols=${encodeURIComponent(symbols.join(","))}`, { signal, timeoutMs: 20000 }),
  status: (signal?: AbortSignal) => apiRequest<MarketStatus>("/api/market/status", { signal, timeoutMs: 15000 }),
  metrics: (symbol: string, signal?: AbortSignal) => apiRequest<SymbolMetrics>(`/api/market/metrics?symbol=${encodeURIComponent(symbol)}`, { signal, timeoutMs: 20000 }),
  news: (symbol?: string, signal?: AbortSignal) =>
    apiRequest<{ items: NewsItem[]; fetchedAt: string; source: "live" | "cache" }>(`/api/market/news${symbol ? `?symbol=${encodeURIComponent(symbol)}` : ""}`, { signal, timeoutMs: 20000 }),
  search: (q: string, signal?: AbortSignal) => apiRequest<SymbolMatch[]>(`/api/market/search?q=${encodeURIComponent(q)}`, { signal, timeoutMs: 15000 }),
};
