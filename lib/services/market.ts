import "server-only";
import { UpstreamError } from "./ai/prompts";

/**
 * Market data through Finnhub (server-side only; FINNHUB_API_KEY never reaches the browser).
 * Responses are cached in memory for a short time so the free quota lasts.
 */
export interface Quote { symbol: string; price: number; change: number; changePercent: number; high: number; low: number; open: number; prevClose: number; time: string }
export interface SymbolMatch { symbol: string; description: string; type: string }

const BASE = "https://finnhub.io/api/v1";
const QUOTE_TTL = 60_000;
const SEARCH_TTL = 10 * 60_000;
const cache = new Map<string, { at: number; value: unknown }>();

export const marketConfigured = () => Boolean(process.env.FINNHUB_API_KEY);
export const marketService = () =>
  marketConfigured() ? ({ id: "finnhub", label: "Finnhub market data", live: true } as const) : ({ id: "none", label: "Not connected", live: false } as const);

async function get<T>(path: string, ttl: number): Promise<T> {
  const hit = cache.get(path);
  if (hit && Date.now() - hit.at < ttl) return hit.value as T;
  const key = process.env.FINNHUB_API_KEY;
  if (!key) throw Object.assign(new Error("Market data is not configured on this server."), { name: "ProviderNotConfiguredError" });
  const res = await fetch(`${BASE}${path}`, { headers: { "X-Finnhub-Token": key }, signal: AbortSignal.timeout(15_000), cache: "no-store" })
    .catch(() => { throw new UpstreamError("Market data took too long to load. Please try again.", 504); });
  if (!res.ok) {
    console.error("[finnhub]", res.status, path);
    throw new UpstreamError(res.status === 429 ? "Market data limit reached. Please wait a minute." : "Market data is unavailable right now.", res.status, res.status === 429);
  }
  const value = (await res.json()) as T;
  cache.set(path, { at: Date.now(), value });
  if (cache.size > 500) cache.delete(cache.keys().next().value as string);
  return value;
}

export const SYMBOL_RE = /^[A-Z0-9.\-]{1,12}$/;

export async function getQuotes(symbols: string[]): Promise<{ quotes: Quote[]; missing: string[] }> {
  const results = await Promise.all(symbols.map(async (symbol) => {
    const q = await get<{ c: number; d: number | null; dp: number | null; h: number; l: number; o: number; pc: number; t: number }>(`/quote?symbol=${encodeURIComponent(symbol)}`, QUOTE_TTL);
    // Finnhub returns zeros for unknown symbols
    if (!q || !q.t || !q.c) return { symbol, quote: null };
    return { symbol, quote: { symbol, price: q.c, change: q.d ?? 0, changePercent: q.dp ?? 0, high: q.h, low: q.l, open: q.o, prevClose: q.pc, time: new Date(q.t * 1000).toISOString() } };
  }));
  return { quotes: results.flatMap((r) => (r.quote ? [r.quote] : [])), missing: results.filter((r) => !r.quote).map((r) => r.symbol) };
}

export async function searchSymbols(q: string): Promise<SymbolMatch[]> {
  const data = await get<{ result?: { symbol: string; displaySymbol: string; description: string; type: string }[] }>(`/search?q=${encodeURIComponent(q)}&exchange=US`, SEARCH_TTL);
  return (data.result ?? [])
    .filter((r) => SYMBOL_RE.test(r.symbol) && /Common Stock|ETP|ETF|ADR/i.test(r.type))
    .slice(0, 8)
    .map((r) => ({ symbol: r.symbol, description: r.description, type: r.type }));
}
