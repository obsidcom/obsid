"use client";
import { Activity, ChevronDown, LoaderCircle, MessagesSquare, Plus, RefreshCw, Search, TrendingDown, TrendingUp, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { useToast } from "@/components/ui/toast";
import { ApiError, isAbort } from "@/lib/client/http";
import { marketClient, type MarketStatus, type Quote, type SymbolMatch, type SymbolMetrics } from "@/lib/client/market";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

const MAX = 12;
const money = (n: number) => n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const when = (iso: string) => new Date(iso).toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
const clock = (iso: string) => new Date(iso).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit", second: "2-digit" });
const pct = (n: number | null) => (n == null ? "—" : `${n >= 0 ? "+" : ""}${n.toFixed(2)}%`);

/**
 * Live watchlist. Prices come from Finnhub through /api/market/* (the key stays on the
 * server). Every quote shows the time of its last trade and whether it was fetched just now
 * or served from the shared cache, so nothing looks more current than it is.
 */
export function MarketsPanel() {
  const { state, ready, update } = useStore();
  const toast = useToast();
  const symbols = state.watchlist ?? [];
  const [quotes, setQuotes] = useState<Record<string, Quote>>({});
  const [missing, setMissing] = useState<string[]>([]);
  const [status, setStatus] = useState<MarketStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<{ text: string; notConfigured: boolean } | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const ctrl = useRef<AbortController | null>(null);
  const key = symbols.join(",");

  const load = useCallback(async () => {
    ctrl.current?.abort();
    const c = new AbortController();
    ctrl.current = c;
    setLoading(true);
    setError(null);
    marketClient.status(c.signal).then(setStatus).catch(() => { /* status is optional context */ });
    if (!symbols.length) { setQuotes({}); setMissing([]); setLoading(false); return; }
    try {
      const res = await marketClient.quotes(symbols, c.signal);
      setQuotes(Object.fromEntries(res.quotes.map((q) => [q.symbol, q])));
      setMissing(res.missing);
    } catch (e) {
      if (isAbort(e)) return;
      setError({ text: (e as Error).message, notConfigured: e instanceof ApiError && e.code === "not_configured" });
    } finally {
      if (ctrl.current === c) setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => { if (ready) void load(); }, [ready, load]);
  useEffect(() => () => ctrl.current?.abort(), []);

  const add = (s: SymbolMatch) => {
    if (symbols.includes(s.symbol)) return toast({ tone: "info", title: `${s.symbol} is already in your watchlist` });
    if (symbols.length >= MAX) return toast({ tone: "info", title: `Watchlist is full (${MAX} symbols)` });
    update((st) => ({ ...st, watchlist: [...(st.watchlist ?? []), s.symbol] }));
    toast({ title: `${s.symbol} added` });
  };
  const remove = (sym: string) => update((st) => ({ ...st, watchlist: (st.watchlist ?? []).filter((x) => x !== sym) }));

  if (error?.notConfigured)
    return <EmptyState icon={Activity} title="Market data is not connected" text="Add FINNHUB_API_KEY to the server environment to show live quotes here." />;

  const list = Object.values(quotes);
  const fetched = list.length ? list.reduce((a, q) => (q.fetchedAt > a ? q.fetchedAt : a), list[0].fetchedAt) : null;
  const anyCached = list.some((q) => q.source === "cache");

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <section className="card min-w-0 p-6" aria-labelledby="mk-h">
        <div className="flex flex-wrap items-center gap-2">
          <Activity className="size-5 text-lime" aria-hidden />
          <h2 id="mk-h" className="font-semibold">Watchlist</h2>
          {status && (status.isOpen
            ? <Badge tone="lime" dot className="ml-1">US market open</Badge>
            : <Badge className="ml-1">US market closed{status.holiday ? ` · ${status.holiday}` : ""}</Badge>)}
          <Button size="sm" variant="ghost" className="ml-auto" onClick={() => void load()} disabled={loading || !symbols.length} aria-label="Refresh quotes">
            <RefreshCw className={cn("size-4", loading && "animate-spin")} /> Refresh
          </Button>
        </div>
        {status && !status.isOpen && list.length > 0 && (
          <p className="mt-3 text-xs text-subtle">Prices below are from the last trade before the market closed.</p>
        )}

        {error && (
          <p role="alert" className="mt-5 flex items-center gap-3 rounded-xl border border-danger/30 bg-danger/5 px-3.5 py-2.5 text-sm text-danger">
            <span className="flex-1">{error.text}</span>
            <button onClick={() => void load()} className="font-medium underline-offset-2 hover:underline">Retry</button>
          </p>
        )}

        {!symbols.length ? (
          <div className="mt-6"><EmptyState icon={Search} title="Your watchlist is empty" text="Search for a stock or ETF to start following it. The Assistant can then use its live quote when you mention it." /></div>
        ) : (
          <ul className="mt-5 divide-y divide-line">
            {symbols.map((sym) => {
              const q = quotes[sym];
              const up = (q?.change ?? 0) >= 0;
              const expanded = open === sym;
              return (
                <li key={sym} className="py-1">
                  <div className="group flex items-center gap-3 py-2.5">
                    <button onClick={() => setOpen(expanded ? null : sym)} aria-expanded={expanded} aria-label={`${expanded ? "Hide" : "Show"} details for ${sym}`}
                      className="flex min-w-0 flex-1 items-center gap-2 text-left">
                      <ChevronDown className={cn("size-4 shrink-0 text-subtle transition-transform", expanded && "rotate-180")} aria-hidden />
                      <span className="min-w-0">
                        <span className="block font-display font-medium tracking-tight">{sym}</span>
                        <span className="block truncate text-xs text-subtle">
                          {q ? `Last trade ${when(q.time)}` : missing.includes(sym) ? "No quote available for this symbol" : loading ? "Loading…" : error ? "Couldn't load" : "—"}
                        </span>
                      </span>
                    </button>
                    {q ? (
                      <div className="text-right tabular-nums">
                        <p className="font-medium">{money(q.price)}</p>
                        <p className={cn("flex items-center justify-end gap-1 text-xs", up ? "text-lime" : "text-danger")}>
                          {up ? <TrendingUp className="size-3.5" aria-hidden /> : <TrendingDown className="size-3.5" aria-hidden />}
                          {up ? "+" : ""}{money(q.change)} ({pct(q.changePercent)})
                        </p>
                      </div>
                    ) : loading ? (
                      <div className="h-9 w-24 animate-pulse rounded-lg bg-elevated/70" />
                    ) : null}
                    <button onClick={() => remove(sym)} aria-label={`Remove ${sym}`} className="rounded-lg p-1.5 text-subtle opacity-60 transition hover:bg-elevated hover:text-danger group-hover:opacity-100">
                      <X className="size-4" />
                    </button>
                  </div>
                  {expanded && <SymbolDetails symbol={sym} quote={q} />}
                </li>
              );
            })}
          </ul>
        )}

        <p className="mt-5 text-xs leading-relaxed text-subtle">
          Prices in USD from Finnhub.
          {fetched && <> {anyCached ? "Served from OBSID's shared cache, fetched" : "Fetched live"} at {clock(fetched)}; quotes refresh at most once a minute.</>}
          {" "}Information only, not investment advice.
        </p>
      </section>

      <SymbolSearch onAdd={add} />
    </div>
  );
}

/** Day figures plus the historical context available on the Finnhub free plan. */
function SymbolDetails({ symbol, quote }: { symbol: string; quote?: Quote }) {
  const [m, setM] = useState<SymbolMetrics | null>(null);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    const c = new AbortController();
    marketClient.metrics(symbol, c.signal).then(setM).catch((e) => { if (!isAbort(e)) setErr((e as Error).message); });
    return () => c.abort();
  }, [symbol]);

  const row = (label: string, value: React.ReactNode) => (
    <div className="flex items-baseline justify-between gap-3 py-1.5"><dt className="text-subtle">{label}</dt><dd className="text-right tabular-nums text-fg/90">{value}</dd></div>
  );
  const prompt = `How is $${symbol} doing today? Explain the move in plain words and what to keep in mind.`;

  return (
    <div className="mb-3 ml-6 rounded-xl border border-line bg-ink/50 p-4 text-sm">
      {m?.name && <p className="mb-2 font-medium">{m.name}</p>}
      <dl className="grid gap-x-8 sm:grid-cols-2">
        <div>
          {quote ? <>
            {row("Open", money(quote.open))}
            {row("Previous close", money(quote.prevClose))}
            {row("Day range", `${money(quote.low)} – ${money(quote.high)}`)}
          </> : <p className="py-1.5 text-subtle">No quote for today.</p>}
        </div>
        <div>
          {err ? <p className="py-1.5 text-subtle">{err}</p> : !m ? (
            <div className="space-y-2 py-1.5"><div className="h-3 w-3/4 animate-pulse rounded bg-elevated/70" /><div className="h-3 w-2/3 animate-pulse rounded bg-elevated/70" /></div>
          ) : <>
            {row("52-week high", m.week52High != null ? `${money(m.week52High)}${m.week52HighDate ? ` · ${m.week52HighDate}` : ""}` : "—")}
            {row("52-week low", m.week52Low != null ? `${money(m.week52Low)}${m.week52LowDate ? ` · ${m.week52LowDate}` : ""}` : "—")}
            {row("Return 13 / 26 / 52 weeks", `${pct(m.return13w)} · ${pct(m.return26w)} · ${pct(m.return52w)}`)}
          </>}
        </div>
      </dl>
      <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-line pt-3">
        <Link href={`/dashboard/assistant?prompt=${encodeURIComponent(prompt)}`} className="inline-flex items-center gap-1.5 text-xs font-medium text-lime hover:text-lime-soft">
          <MessagesSquare className="size-3.5" aria-hidden /> Ask the Assistant about {symbol}
        </Link>
        <span className="ml-auto text-[0.7rem] text-subtle">Basic financials from Finnhub{m ? `, ${m.source === "cache" ? "cached" : "fetched"} ${clock(m.fetchedAt)}` : ""}. Price history charts need a paid data plan.</span>
      </div>
    </div>
  );
}

function SymbolSearch({ onAdd }: { onAdd: (s: SymbolMatch) => void }) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<SymbolMatch[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const term = q.trim();
    if (!term) { setResults(null); setError(null); return; }
    const c = new AbortController();
    const t = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try { setResults(await marketClient.search(term, c.signal)); }
      catch (e) { if (!isAbort(e)) setError((e as Error).message); }
      finally { if (!c.signal.aborted) setLoading(false); }
    }, 400);
    return () => { clearTimeout(t); c.abort(); };
  }, [q]);

  return (
    <div className="card h-fit space-y-4 p-5">
      <h2 className="font-semibold">Add to watchlist</h2>
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-subtle" aria-hidden />
        <input className="input pl-9" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search a company or ticker" aria-label="Search symbols" maxLength={30} />
        {loading && <LoaderCircle className="absolute right-3 top-1/2 size-4 -translate-y-1/2 animate-spin text-subtle" aria-hidden />}
      </div>
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      {results && !results.length && !loading && <p className="text-sm text-muted">No US stocks or ETFs match “{q.trim()}”.</p>}
      {results && results.length > 0 && (
        <ul className="divide-y divide-line">
          {results.map((r) => (
            <li key={r.symbol}>
              <button onClick={() => onAdd(r)} className="group flex w-full items-center gap-3 py-2.5 text-left">
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium">{r.symbol}</span>
                  <span className="block truncate text-xs text-subtle">{r.description}</span>
                </span>
                <Plus className="size-4 text-subtle transition-colors group-hover:text-lime" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="text-xs text-subtle">US-listed stocks and ETFs. Up to {MAX} symbols. Mention a watchlist symbol (or write $TICKER) in the Assistant to include its live quote.</p>
    </div>
  );
}
