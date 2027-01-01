import "server-only";
import { marketContextFor, newsContextFor, SYMBOL_RE } from "./market";
import type { AiContext } from "./ai/types";

/** Watchlist sent by the client: up to 12 valid ticker symbols, or an empty list. */
export function parseWatchlist(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((s): s is string => typeof s === "string").map((s) => s.trim().toUpperCase()).filter((s) => SYMBOL_RE.test(s)))].slice(0, 12);
}

/**
 * Which ticker symbols a message refers to: explicit "$AAPL" mentions, watchlist symbols written
 * as words ("how is NVDA doing"), or the whole watchlist when the user asks about it.
 * Plain words are never guessed as tickers, to avoid false matches like "AI" or "IT".
 */
export function symbolsIn(text: string, watchlist: string[]): string[] {
  const found = new Set<string>();
  for (const m of text.matchAll(/\$([A-Za-z][A-Za-z0-9.\-]{0,9})\b/g)) {
    const s = m[1].toUpperCase();
    if (SYMBOL_RE.test(s)) found.add(s);
  }
  for (const s of watchlist) if (new RegExp(`(^|[^A-Za-z0-9])${s.replace(/[.\-]/g, "\$&")}([^A-Za-z0-9]|$)`).test(text)) found.add(s);
  if (/\bwatch ?list\b/i.test(text)) watchlist.slice(0, 5).forEach((s) => found.add(s));
  return [...found].slice(0, 5);
}

/** Shared context for an AI request, built from other modules on the server. */
export async function buildContext(text: string, watchlist: string[]): Promise<AiContext> {
  const symbols = symbolsIn(text, watchlist);
  // headlines only when the message asks for news (English or Indonesian)
  const wantsNews = /\b(news|headlines?|berita|kabar)\b/i.test(text);
  const [quotes, news] = await Promise.all([symbols.length ? marketContextFor(symbols) : null, wantsNews ? newsContextFor(symbols) : null]);
  const market = [quotes, news].filter(Boolean).join("\n\n");
  return { market: market || null };
}

// Agent runs already in progress, keyed by visitor + task, so a double click or a resent
// request doesn't execute the same task twice at the same time.
const running = new Map<string, number>();
export function claimRun(key: string): boolean {
  const now = Date.now();
  for (const [k, t] of running) if (now - t > 120_000) running.delete(k);
  if (running.has(key)) return false;
  running.set(key, now);
  return true;
}
export const releaseRun = (key: string) => void running.delete(key);
