"use client";
import { ArrowUpRight, MessagesSquare, Newspaper, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { marketClient, type NewsItem } from "@/lib/client/market";
import { useStore } from "@/lib/store";
import { cn, timeAgo } from "@/lib/utils";

// skip summaries that only repeat the headline (common for wire stories)
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const hasSummary = (n: NewsItem) => !!n.summary && !norm(n.summary).startsWith(norm(n.headline).slice(0, 40));

/** Live market news from Finnhub: general headlines or one watchlist symbol's news from the past week. */
export function NewsPanel() {
  const { state, ready } = useStore();
  const [symbol, setSymbol] = useState<string>("");
  const [items, setItems] = useState<NewsItem[] | null>(null);
  const [fetchedAt, setFetchedAt] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback((s: string, signal?: AbortSignal) => {
    setError(null); setItems(null);
    marketClient.news(s || undefined, signal)
      .then((r) => { setItems(r.items); setFetchedAt(r.fetchedAt); })
      .catch((e: Error) => { if (e.name !== "AbortError") setError(e.message || "News is unavailable right now."); });
  }, []);

  useEffect(() => { const c = new AbortController(); load(symbol, c.signal); return () => c.abort(); }, [symbol, load]);

  const ask = symbol ? `What's the latest news on ${symbol}, and why does it matter?` : "What are the biggest market news stories right now?";

  return (
    <section className="card p-6" aria-labelledby="news-h">
      <div className="flex flex-wrap items-center gap-3">
        <h2 id="news-h" className="flex items-center gap-2 font-semibold"><Newspaper className="size-4 text-lime" aria-hidden />Market news</h2>
        <Badge tone="info">Live · Finnhub</Badge>
        <Button size="sm" variant="ghost" className="ml-auto" onClick={() => load(symbol)} aria-label="Refresh news"><RotateCcw className="size-3.5" /> Refresh</Button>
      </div>

      <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="News filter">
        {["", ...(ready ? state.watchlist : [])].map((s) => (
          <button key={s || "all"} role="tab" aria-selected={symbol === s} onClick={() => setSymbol(s)}
            className={cn("rounded-full border px-3 py-1 text-xs transition-colors", symbol === s ? "border-lime/50 bg-lime/10 text-fg" : "border-line text-muted hover:text-fg")}>
            {s || "Top stories"}
          </button>
        ))}
      </div>

      <div className="mt-5">
        {error ? (
          <div role="alert" className="flex flex-wrap items-center gap-3 rounded-xl border border-line px-4 py-4 text-sm text-muted">
            {error}<button onClick={() => load(symbol)} className="inline-flex items-center gap-1.5 font-medium text-lime"><RotateCcw className="size-3.5" /> Retry</button>
          </div>
        ) : !items ? (
          <ul className="space-y-3" aria-label="Loading news">{[0, 1, 2, 3].map((i) => <li key={i} className="h-16 animate-pulse rounded-xl bg-elevated/60" />)}</ul>
        ) : items.length === 0 ? (
          <p className="rounded-xl border border-line px-4 py-4 text-sm text-muted">{symbol ? `No news for ${symbol} in the past week.` : "No news right now."}</p>
        ) : (
          <ul className="divide-y divide-line">
            {items.map((n) => (
              <li key={`${n.id}-${n.url}`} className="py-4 first:pt-0">
                <a href={n.url} target="_blank" rel="noopener noreferrer nofollow" className="group block">
                  <p className="font-medium leading-snug group-hover:text-lime">{n.headline}<ArrowUpRight className="ml-1 inline size-3.5 opacity-50" aria-hidden /></p>
                  {hasSummary(n) && <p className="mt-1.5 line-clamp-2 text-sm text-muted">{n.summary}</p>}
                  <p className="mt-2 text-xs text-subtle">{n.source || "Source"} · {timeAgo(n.publishedAt)}</p>
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-5 flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-subtle">Headlines from Finnhub{fetchedAt ? `, fetched ${timeAgo(fetchedAt)}` : ""}. Links open the original article. Information only, not investment advice.</p>
        <Link href={`/dashboard/assistant?new=1&prompt=${encodeURIComponent(ask)}`} className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-lime hover:text-lime-soft">
          <MessagesSquare className="size-4" aria-hidden /> Ask the Assistant
        </Link>
      </div>
    </section>
  );
}
