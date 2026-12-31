"use client";
import { motion } from "framer-motion";
import { ArrowRight, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { marketClient, type MarketStatus, type Quote } from "@/lib/client/market";
import { cn } from "@/lib/utils";

const SYMBOLS = ["SPY", "QQQ", "AAPL", "MSFT", "NVDA"];

/** Live market snapshot from Finnhub, the same data the Finance dashboard uses. Nothing here is illustrative. */
export function FinanceExperience() {
  const [quotes, setQuotes] = useState<Quote[] | null>(null);
  const [status, setStatus] = useState<MarketStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback((signal?: AbortSignal) => {
    setError(null);
    marketClient.quotes(SYMBOLS, signal).then((r) => setQuotes(SYMBOLS.map((s) => r.quotes.find((q) => q.symbol === s)).filter((q): q is Quote => !!q)))
      .catch((e: Error) => { if (e.name !== "AbortError") setError(e.message || "Market data is unavailable right now."); });
    marketClient.status(signal).then(setStatus).catch(() => {});
  }, []);

  useEffect(() => {
    const ctrl = new AbortController();
    load(ctrl.signal);
    const t = setInterval(() => load(ctrl.signal), 60_000);
    return () => { clearInterval(t); ctrl.abort(); };
  }, [load]);

  const maxMove = Math.max(1, ...(quotes ?? []).map((q) => Math.abs(q.changePercent)));
  const fetched = quotes?.[0]?.fetchedAt;

  return (
    <div className="card relative overflow-hidden">
      <div className="glow-layer pointer-events-none absolute -right-32 -top-32 size-96 bg-[radial-gradient(closest-side,rgba(245,245,245,0.10),transparent)]" aria-hidden />

      <div className="relative flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-7">
        <p className="text-sm text-muted">Markets right now</p>
        <div className="flex items-center gap-2">
          {status && <Badge tone={status.isOpen ? "lime" : "neutral"} dot={status.isOpen}>US market {status.isOpen ? "open" : "closed"}</Badge>}
          <Badge tone="info">Live · Finnhub</Badge>
        </div>
      </div>

      <div className="relative p-5 sm:p-7">
        {error ? (
          <div role="alert" className="flex flex-wrap items-center gap-3 rounded-xl border border-line px-4 py-4 text-sm text-muted">
            {error}
            <button onClick={() => load()} className="inline-flex items-center gap-1.5 font-medium text-lime"><RotateCcw className="size-3.5" /> Retry</button>
          </div>
        ) : !quotes ? (
          <ul className="space-y-3" aria-label="Loading live quotes">
            {SYMBOLS.map((s) => <li key={s} className="h-12 animate-pulse rounded-xl bg-elevated/60" />)}
          </ul>
        ) : (
          <ul className="space-y-2.5">
            {quotes.map((q) => {
              const up = q.changePercent >= 0;
              return (
                <li key={q.symbol} className="grid grid-cols-[4rem_1fr_auto] items-center gap-4 rounded-xl border border-line bg-ink/50 px-4 py-3">
                  <span className="font-mono text-sm font-medium">{q.symbol}</span>
                  <span className="relative h-1.5 overflow-hidden rounded-full bg-line" aria-hidden>
                    <motion.span className={cn("absolute inset-y-0 left-0 rounded-full", up ? "bg-lime" : "bg-subtle")}
                      initial={{ width: 0 }} animate={{ width: `${(Math.abs(q.changePercent) / maxMove) * 100}%` }} transition={{ type: "spring", stiffness: 90, damping: 20 }} />
                  </span>
                  <span className="text-right text-sm tabular-nums">
                    <span className="font-medium">${q.price.toFixed(2)}</span>
                    <span className={cn("ml-3", up ? "text-fg" : "text-muted")}>{up ? "+" : ""}{q.changePercent.toFixed(2)}%</span>
                  </span>
                </li>
              );
            })}
          </ul>
        )}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-subtle">
            {fetched ? `Day change vs previous close. Fetched ${new Date(fetched).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}, refreshes every minute.` : "Quotes from Finnhub."} Information only, not advice.
          </p>
          <Link href="/dashboard/finance" className="inline-flex items-center gap-1.5 text-sm font-medium text-lime hover:text-lime-soft">
            Open Finance <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
