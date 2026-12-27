"use client";
import { Activity, LoaderCircle, Plus, RefreshCw, Search, TrendingDown, TrendingUp, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { useToast } from "@/components/ui/toast";
import { ApiError, isAbort } from "@/lib/client/http";
import { marketClient, type Quote, type SymbolMatch } from "@/lib/client/market";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

const MAX = 12;
const money = (n: number) => n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const when = (iso: string) => new Date(iso).toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });

/**
 * Live watchlist. Prices come from Finnhub through /api/market/* (the key stays on the
 * server). Quotes can be delayed and show the time of the last trade, so nothing is
 * presented as more current than it is.
 */
export function MarketsPanel() {
  const { state, ready, update } = useStore();
  const toast = useToast();
  const symbols = state.watchlist ?? [];
  const [quotes, setQuotes] = useState<Record<string, Quote>>({});
  const [missing, setMissing] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<{ text: string; notConfigured: boolean } | null>(null);
  const [fetchedAt, setFetchedAt] = useState<Date | null>(null);
  const ctrl = useRef<AbortController | null>(null);
  const key = symbols.join(",");

  const load = useCallback(async () => {
    if (!symbols.length) { setQuotes({}); setMissing([]); return; }
    ctrl.current?.abort();
    const c = new AbortController();
    ctrl.current = c;
    setLoading(true);
    setError(null);
    try {
      const res = await marketClient.quotes(symbols, c.signal);
      setQuotes(Object.fromEntries(res.quotes.map((q) => [q.symbol, q])));
      setMissing(res.missing);
      setFetchedAt(new Date());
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

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <section className="card p-6" aria-labelledby="mk-h">
        <div className="flex flex-wrap items-center gap-2">
          <Activity className="size-5 text-lime" aria-hidden />
          <h2 id="mk-h" className="font-semibold">Watchlist</h2>
          <Badge tone="lime" dot className="ml-1">Live data</Badge>
          <Button size="sm" variant="ghost" className="ml-auto" onClick={() => void load()} disabled={loading || !symbols.length} aria-label="Refresh quotes">
            <RefreshCw className={cn("size-4", loading && "animate-spin")} /> Refresh
          </Button>
        </div>

        {error && (
          <p role="alert" className="mt-5 flex items-center gap-3 rounded-xl border border-danger/30 bg-danger/5 px-3.5 py-2.5 text-sm text-danger">
            <span className="flex-1">{error.text}</span>
            <button onClick={() => void load()} className="font-medium underline-offset-2 hover:underline">Retry</button>
          </p>
        )}

        {!symbols.length ? (
          <div className="mt-6"><EmptyState icon={Search} title="Your watchlist is empty" text="Search for a stock or ETF on the right to start following it." /></div>
        ) : (
          <ul className="mt-5 divide-y divide-line">
            {symbols.map((sym) => {
              const q = quotes[sym];
              const up = (q?.change ?? 0) >= 0;
              return (
                <li key={sym} className="group flex items-center gap-3 py-3.5">
                  <div className="min-w-0 flex-1">
                    <p className="font-display font-medium tracking-tight">{sym}</p>
                    <p className="text-xs text-subtle">
                      {q ? `Day range ${money(q.low)} – ${money(q.high)} · last trade ${when(q.time)}` : missing.includes(sym) ? "No quote available for this symbol" : loading ? "Loading…" : "—"}
                    </p>
                  </div>
                  {q ? (
                    <div className="text-right tabular-nums">
                      <p className="font-medium">{money(q.price)}</p>
                      <p className={cn("flex items-center justify-end gap-1 text-xs", up ? "text-lime" : "text-danger")}>
                        {up ? <TrendingUp className="size-3.5" aria-hidden /> : <TrendingDown className="size-3.5" aria-hidden />}
                        {up ? "+" : ""}{money(q.change)} ({up ? "+" : ""}{q.changePercent.toFixed(2)}%)
                      </p>
                    </div>
                  ) : loading ? (
                    <div className="h-9 w-24 animate-pulse rounded-lg bg-elevated/70" />
                  ) : null}
                  <button onClick={() => remove(sym)} aria-label={`Remove ${sym}`} className="rounded-lg p-1.5 text-subtle opacity-60 transition hover:bg-elevated hover:text-danger group-hover:opacity-100">
                    <X className="size-4" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        <p className="mt-5 text-xs leading-relaxed text-subtle">
          Prices in USD from Finnhub, which may be delayed. Each row shows the time of its last trade{fetchedAt ? `; loaded ${fetchedAt.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}` : ""}. Information only, not investment advice.
        </p>
      </section>

      <SymbolSearch onAdd={add} />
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
      <p className="text-xs text-subtle">US-listed stocks and ETFs. Up to {MAX} symbols.</p>
    </div>
  );
}
