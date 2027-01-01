import "server-only";
import { UpstreamError } from "./ai/prompts";

/**
 * Market data through Finnhub (server-side only; FINNHUB_API_KEY never reaches the browser).
 *
 * One shared, in-memory cache serves the Finance view, the assistant, and agents, so the
 * same symbol is not fetched twice within its freshness window. Every result says whether it
 * came straight from Finnhub ("live") or from that cache, and when it was fetched.
 *
 * Free-plan scope: quotes, market status, basic financials (52-week range, period returns),
 * and company profiles. Historical candles are a paid Finnhub feature and are not used.
 */
export interface Quote {
  symbol: string; price: number; change: number; changePercent: number; high: number; low: number; open: number; prevClose: number;
  /** time of the last trade reported by Finnhub */
  time: string;
  /** when OBSID fetched this quote from Finnhub */
  fetchedAt: string;
  source: "live" | "cache";
}
export interface SymbolMatch { symbol: string; description: string; type: string }
export interface MarketStatus { exchange: string; isOpen: boolean; session: string | null; holiday: string | null; fetchedAt: string }
export interface SymbolMetrics {
  symbol: string; name: string | null;
  week52High: number | null; week52HighDate: string | null; week52Low: number | null; week52LowDate: string | null;
  return13w: number | null; return26w: number | null; return52w: number | null;
  fetchedAt: string; source: "live" | "cache";
}

const BASE = "https://finnhub.io/api/v1";
const TTL = { quote: 60_000, search: 10 * 60_000, status: 5 * 60_000, metrics: 6 * 60 * 60_000, profile: 24 * 60 * 60_000, news: 10 * 60_000 };
const cache = new Map<string, { at: number; value: unknown }>();
// Requests already on their way to Finnhub, so concurrent callers share one call
const inflight = new Map<string, Promise<unknown>>();

export const marketConfigured = () => Boolean(process.env.FINNHUB_API_KEY);
export const marketService = () =>
  marketConfigured() ? ({ id: "finnhub", label: "Finnhub market data", live: true } as const) : ({ id: "none", label: "Not connected", live: false } as const);

async function get<T>(path: string, ttl: number): Promise<{ value: T; fetchedAt: string; source: "live" | "cache" }> {
  const hit = cache.get(path);
  if (hit && Date.now() - hit.at < ttl) return { value: hit.value as T, fetchedAt: new Date(hit.at).toISOString(), source: "cache" };
  const key = process.env.FINNHUB_API_KEY;
  if (!key) throw Object.assign(new Error("Market data is not configured on this server."), { name: "ProviderNotConfiguredError" });

  let p = inflight.get(path);
  if (!p) {
    p = (async () => {
      const res = await fetch(`${BASE}${path}`, { headers: { "X-Finnhub-Token": key }, signal: AbortSignal.timeout(15_000), cache: "no-store" })
        .catch(() => { throw new UpstreamError("Market data took too long to load. Please try again.", 504); });
      if (!res.ok) {
        console.error("[finnhub]", res.status, path.split("?")[0]);
        if (res.status === 403) throw new UpstreamError("This market data isn't available on the current Finnhub plan.", 403);
        throw new UpstreamError(res.status === 429 ? "Market data limit reached. Please wait a minute." : "Market data is unavailable right now.", res.status, res.status === 429);
      }
      const value = await res.json();
      cache.set(path, { at: Date.now(), value });
      if (cache.size > 800) cache.delete(cache.keys().next().value as string);
      return value;
    })().finally(() => inflight.delete(path));
    inflight.set(path, p);
  }
  const value = (await p) as T;
  return { value, fetchedAt: new Date(cache.get(path)?.at ?? Date.now()).toISOString(), source: "live" };
}

export const SYMBOL_RE = /^[A-Z0-9.\-]{1,12}$/;

export async function getQuotes(symbols: string[]): Promise<{ quotes: Quote[]; missing: string[] }> {
  const results = await Promise.all(symbols.map(async (symbol) => {
    const r = await get<{ c: number; d: number | null; dp: number | null; h: number; l: number; o: number; pc: number; t: number }>(`/quote?symbol=${encodeURIComponent(symbol)}`, TTL.quote);
    const q = r.value;
    // Finnhub returns zeros for unknown symbols
    if (!q || !q.t || !q.c) return { symbol, quote: null };
    return {
      symbol,
      quote: { symbol, price: q.c, change: q.d ?? 0, changePercent: q.dp ?? 0, high: q.h, low: q.l, open: q.o, prevClose: q.pc, time: new Date(q.t * 1000).toISOString(), fetchedAt: r.fetchedAt, source: r.source },
    };
  }));
  return { quotes: results.flatMap((r) => (r.quote ? [r.quote] : [])), missing: results.filter((r) => !r.quote).map((r) => r.symbol) };
}

export async function getMarketStatus(exchange = "US"): Promise<MarketStatus> {
  const r = await get<{ exchange: string; isOpen: boolean; session: string | null; holiday: string | null }>(`/stock/market-status?exchange=${exchange}`, TTL.status);
  return { exchange: r.value.exchange, isOpen: Boolean(r.value.isOpen), session: r.value.session ?? null, holiday: r.value.holiday ?? null, fetchedAt: r.fetchedAt };
}

export async function getMetrics(symbol: string): Promise<SymbolMetrics> {
  const [m, p] = await Promise.all([
    get<{ metric?: Record<string, number | string | null> }>(`/stock/metric?symbol=${encodeURIComponent(symbol)}&metric=all`, TTL.metrics),
    get<{ name?: string }>(`/stock/profile2?symbol=${encodeURIComponent(symbol)}`, TTL.profile).catch(() => null),
  ]);
  const x = m.value.metric ?? {};
  const num = (k: string) => (typeof x[k] === "number" ? (x[k] as number) : null);
  const str = (k: string) => (typeof x[k] === "string" ? (x[k] as string) : null);
  return {
    symbol, name: p?.value.name || null,
    week52High: num("52WeekHigh"), week52HighDate: str("52WeekHighDate"), week52Low: num("52WeekLow"), week52LowDate: str("52WeekLowDate"),
    return13w: num("13WeekPriceReturnDaily"), return26w: num("26WeekPriceReturnDaily"), return52w: num("52WeekPriceReturnDaily"),
    fetchedAt: m.fetchedAt, source: m.source,
  };
}

export async function searchSymbols(q: string): Promise<SymbolMatch[]> {
  const r = await get<{ result?: { symbol: string; displaySymbol: string; description: string; type: string }[] }>(`/search?q=${encodeURIComponent(q)}&exchange=US`, TTL.search);
  return (r.value.result ?? [])
    .filter((x) => SYMBOL_RE.test(x.symbol) && /Common Stock|ETP|ETF|ADR/i.test(x.type))
    .slice(0, 8)
    .map((x) => ({ symbol: x.symbol, description: x.description, type: x.type }));
}

export interface NewsItem { id: number; headline: string; summary: string; source: string; url: string; publishedAt: string; related: string }
type RawNews = { id?: number; headline?: string; summary?: string; source?: string; url?: string; datetime?: number; related?: string };

function cleanNews(raw: RawNews[], limit: number): NewsItem[] {
  const seen = new Set<string>();
  return (Array.isArray(raw) ? raw : [])
    .filter((n) => n.headline && n.url && /^https?:\/\//.test(n.url) && n.datetime)
    .filter((n) => { const k = n.headline!.trim().toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; })
    .sort((a, b) => (b.datetime ?? 0) - (a.datetime ?? 0))
    .slice(0, limit)
    .map((n) => ({
      id: n.id ?? 0, headline: n.headline!.trim().slice(0, 240), summary: (n.summary ?? "").trim().slice(0, 400),
      source: (n.source ?? "").trim().slice(0, 60), url: n.url!, publishedAt: new Date((n.datetime ?? 0) * 1000).toISOString(), related: (n.related ?? "").slice(0, 60),
    }));
}

/** Latest market news from Finnhub: general headlines, or one company's news from the past week. */
export async function getNews(symbol?: string, limit = 20): Promise<{ items: NewsItem[]; fetchedAt: string; source: "live" | "cache" }> {
  if (symbol) {
    const d = (x: Date) => x.toISOString().slice(0, 10);
    const r = await get<RawNews[]>(`/company-news?symbol=${encodeURIComponent(symbol)}&from=${d(new Date(Date.now() - 7 * 86_400_000))}&to=${d(new Date())}`, TTL.news);
    return { items: cleanNews(r.value, limit), fetchedAt: r.fetchedAt, source: r.source };
  }
  const r = await get<RawNews[]>("/news?category=general", TTL.news);
  return { items: cleanNews(r.value, limit), fetchedAt: r.fetchedAt, source: r.source };
}

/** Headlines for AI requests that ask about news, so answers cite real articles instead of guessing. */
export async function newsContextFor(symbols: string[]): Promise<string | null> {
  if (!marketConfigured()) return null;
  try {
    const sets = symbols.length
      ? await Promise.all(symbols.slice(0, 3).map(async (s) => ({ s, r: await getNews(s, 5) })))
      : [{ s: "", r: await getNews(undefined, 8) }];
    const lines: string[] = [];
    for (const { s, r } of sets) {
      if (!r.items.length) { if (s) lines.push(`- ${s}: no news from the past week.`); continue; }
      if (s) lines.push(`${s}:`);
      for (const n of r.items) lines.push(`- "${n.headline}" (${n.source}, ${n.publishedAt})${n.summary && n.summary !== n.headline ? `: ${n.summary.slice(0, 200)}` : ""}`);
    }
    if (!lines.length) return null;
    return [
      `Recent news headlines from Finnhub${symbols.length ? ` for ${symbols.slice(0, 3).join(", ")}` : " (general market news)"}:`,
      ...lines,
      "Use only these headlines for news. Name the source and date for each item you mention. Don't invent news, quotes, or details beyond the headline and summary.",
    ].join("\n");
  } catch {
    return null;
  }
}

/**
 * Market context for AI requests: quotes for the symbols a user mentions, with their source
 * and times, so the model can use real figures instead of guessing. Returns null when no
 * symbols apply or market data is unavailable (the AI then says it has no live data).
 */
export async function marketContextFor(symbols: string[]): Promise<string | null> {
  if (!symbols.length || !marketConfigured()) return null;
  try {
    const [{ quotes, missing }, status] = await Promise.all([getQuotes(symbols.slice(0, 5)), getMarketStatus().catch(() => null)]);
    if (!quotes.length) return null;
    const lines = quotes.map((q) =>
      `- ${q.symbol}: ${q.price.toFixed(2)} USD (${q.change >= 0 ? "+" : ""}${q.change.toFixed(2)}, ${q.changePercent >= 0 ? "+" : ""}${q.changePercent.toFixed(2)}% vs previous close ${q.prevClose.toFixed(2)}); day range ${q.low.toFixed(2)}–${q.high.toFixed(2)}; last trade ${q.time}`);
    return [
      `Market data from Finnhub, fetched ${quotes[0].fetchedAt}${status ? `. US market is ${status.isOpen ? "open" : "closed"}${status.holiday ? ` (${status.holiday})` : ""}` : ""}:`,
      ...lines,
      missing.length ? `No quote was available for: ${missing.join(", ")}.` : "",
      "Use only these figures for prices. Mention that they come from Finnhub and the time of the last trade. Do not invent other numbers or forecasts.",
    ].filter(Boolean).join("\n");
  } catch {
    return null;
  }
}
