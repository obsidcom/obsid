"use client";
import { Lightbulb, PieChart, Plus, Radar, ShieldAlert, Sparkles, Trash2 } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { MarketsPanel } from "@/components/dashboard/markets-panel";
import { PageTitle } from "@/components/dashboard/shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DemoNotice } from "@/components/ui/demo-notice";
import { EmptyState } from "@/components/ui/empty-state";
import { Field } from "@/components/ui/field";
import { Tabs } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/toast";
import { assetClasses, type AssetClassKey } from "@/lib/data/content";
import { isSample, sampleHoldings } from "@/lib/data/finance";
import { useStore, type Holding } from "@/lib/store";
import { uid } from "@/lib/utils";

type Tab = "overview" | "markets" | "insights" | "discovery" | "risk";
const shades = ["bg-lime", "bg-lime/75", "bg-lime/55", "bg-lime/40", "bg-lime/25", "bg-lime/15"];
const riskWeight: Record<string, number> = { Low: 1, "Low–Medium": 2, Medium: 3, "Medium–High": 4, High: 5, "Very high": 6 };

function useAllocation(holdings: Holding[]) {
  return useMemo(() => {
    const total = holdings.reduce((s, h) => s + h.amount, 0);
    const byClass = assetClasses
      .map((c) => ({ ...c, value: holdings.filter((h) => h.assetClass === c.key).reduce((s, h) => s + h.amount, 0) }))
      .filter((c) => c.value > 0)
      .map((c) => ({ ...c, share: total ? c.value / total : 0 }))
      .sort((a, b) => b.share - a.share);
    return { total, byClass };
  }, [holdings]);
}

function buildInsights(byClass: ReturnType<typeof useAllocation>["byClass"]) {
  const out: { tone: "lime" | "warn" | "info"; title: string; text: string }[] = [];
  if (!byClass.length) return out;
  const top = byClass[0];
  const highRisk = byClass.filter((c) => riskWeight[c.risk] >= 5).reduce((s, c) => s + c.share, 0);
  const growth = byClass.filter((c) => riskWeight[c.risk] >= 4).reduce((s, c) => s + c.share, 0);
  const has = (k: AssetClassKey) => byClass.some((c) => c.key === k);

  if (top.share > 0.6) out.push({ tone: "warn", title: "Concentrated in one asset class", text: `Most of this allocation sits in ${top.name.toLowerCase()}. Concentration increases the impact of anything that affects that one class.` });
  if (byClass.length >= 4) out.push({ tone: "lime", title: "Spread across several asset classes", text: "Holding different kinds of assets can reduce reliance on any single one, though it does not remove risk." });
  if (highRisk > 0.4) out.push({ tone: "warn", title: "High-volatility assets are a large share", text: "Commodities and digital assets can move sharply. Consider whether this matches your time horizon and comfort with swings." });
  else if (growth > 0.7) out.push({ tone: "info", title: "Growth-oriented profile", text: "Growth assets dominate. This typically means more ups and downs along the way in exchange for long-term growth potential." });
  if (!has("cash")) out.push({ tone: "info", title: "No cash buffer recorded", text: "Many people keep some cash for emergencies so they aren't forced to sell other assets at a bad time." });
  if (byClass.length === 1) out.push({ tone: "info", title: "Single asset class", text: "Adding entries for other holdings will make this overview and its insights more meaningful." });
  return out;
}

export function FinanceView() {
  const { state, update, log } = useStore();
  const toast = useToast();
  const [tab, setTab] = useState<Tab>("overview");
  const { total, byClass } = useAllocation(state.holdings);
  const insights = buildInsights(byClass);
  const hasSample = state.holdings.some(isSample);
  const ledgerActive = state.agents.some((a) => a.id === "ledger" && a.status === "active");

  const [form, setForm] = useState({ label: "", assetClass: "equities" as AssetClassKey, amount: "" });
  const [errs, setErrs] = useState<{ label?: string; amount?: string }>({});
  const [risk, setRisk] = useState("all");

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(form.amount.replace(/,/g, ""));
    const er: typeof errs = {};
    if (form.label.trim().length < 2) er.label = "Give this holding a short name.";
    if (!Number.isFinite(amount) || amount <= 0) er.amount = "Enter a positive amount.";
    else if (amount > 1e12) er.amount = "That amount is too large.";
    setErrs(er);
    if (Object.keys(er).length) return;
    update((s) => ({ ...s, holdings: [...s.holdings, { id: uid("hld"), label: form.label.trim(), assetClass: form.assetClass, amount }] }));
    log(`Holding added: ${form.label.trim()}`);
    setForm({ ...form, label: "", amount: "" });
    toast({ title: "Holding added" });
  };
  const remove = (id: string) => update((s) => ({ ...s, holdings: s.holdings.filter((h) => h.id !== id) }));
  const loadSample = () => { update((s) => ({ ...s, holdings: [...s.holdings.filter((h) => !isSample(h)), ...sampleHoldings()] })); toast({ tone: "info", title: "Sample portfolio loaded", text: "These entries are illustrative, not real holdings." }); };
  const clearAll = () => { update((s) => ({ ...s, holdings: [] })); toast({ tone: "info", title: "Holdings cleared" }); };

  return (
    <div className="mx-auto max-w-6xl">
      <PageTitle title="Finance Intelligence" text="Understand your allocation and the risks behind it. Educational only, not financial advice." />
      <DemoNotice className="mb-6">
        Your portfolio overview and insights are calculated from entries you add {hasSample && <strong>(currently showing a labelled sample portfolio)</strong>}; those values are not priced. The Markets tab shows live quotes from Finnhub.
      </DemoNotice>
      <Tabs<Tab> className="mb-8 w-fit max-w-full" value={tab} onChange={setTab}
        tabs={[{ value: "overview", label: "Portfolio" }, { value: "markets", label: "Markets" }, { value: "insights", label: "AI Insights" }, { value: "discovery", label: "Asset discovery" }, { value: "risk", label: "Risk information" }]} />

      {tab === "overview" && (
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="space-y-6">
            <section className="card p-6" aria-labelledby="alloc-h">
              <div className="flex items-center gap-2">
                <PieChart className="size-5 text-lime" aria-hidden />
                <h2 id="alloc-h" className="font-semibold">Financial overview</h2>
                {hasSample && <Badge tone="info" className="ml-auto">Sample data</Badge>}
              </div>
              {byClass.length === 0 ? (
                <div className="mt-6">
                  <EmptyState icon={PieChart} title="No holdings yet" text="Add your own entries, or load a clearly labelled sample to explore the interface."
                    action={<Button variant="secondary" onClick={loadSample}>Load sample portfolio</Button>} />
                </div>
              ) : (
                <>
                  <div className="mt-6 flex h-3 overflow-hidden rounded-full bg-ink" role="img" aria-label={`Allocation: ${byClass.map((c) => `${c.name} ${Math.round(c.share * 100)}%`).join(", ")}`}>
                    {byClass.map((c, i) => <div key={c.key} className={`${shades[i]} h-full`} style={{ width: `${c.share * 100}%` }} />)}
                  </div>
                  <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                    {byClass.map((c, i) => (
                      <li key={c.key} className="flex items-center gap-2.5 text-sm">
                        <span className={`size-2.5 rounded-full ${shades[i]}`} aria-hidden />
                        <span className="text-muted">{c.name}</span>
                        <span className="ml-auto tabular-nums">{Math.round(c.share * 100)}%</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </section>

            {state.holdings.length > 0 && (
              <section className="card p-6" aria-labelledby="hold-h">
                <div className="flex items-center justify-between">
                  <h2 id="hold-h" className="font-semibold">Portfolio entries</h2>
                  <Button size="sm" variant="ghost" onClick={clearAll}>Clear all</Button>
                </div>
                <ul className="mt-4 divide-y divide-line">
                  {state.holdings.map((h) => (
                    <li key={h.id} className="flex items-center gap-3 py-3 text-sm">
                      <div className="min-w-0 flex-1">
                        <p className="truncate">{h.label}</p>
                        <p className="text-xs text-subtle">{assetClasses.find((c) => c.key === h.assetClass)?.name}</p>
                      </div>
                      <span className="tabular-nums text-muted">{total ? `${Math.round((h.amount / total) * 100)}%` : ""}</span>
                      <button onClick={() => remove(h.id)} aria-label={`Remove ${h.label}`} className="rounded-lg p-1.5 text-subtle hover:bg-elevated hover:text-danger"><Trash2 className="size-4" /></button>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          <form onSubmit={add} noValidate className="card h-fit space-y-4 p-5">
            <h2 className="font-semibold">Add an entry</h2>
            <Field label="Name" htmlFor="h-label" error={errs.label}>
              <input id="h-label" className="input" value={form.label} aria-invalid={!!errs.label} onChange={(e) => setForm({ ...form, label: e.target.value })} placeholder="e.g. Retirement fund" />
            </Field>
            <Field label="Asset class" htmlFor="h-class">
              <select id="h-class" className="input" value={form.assetClass} onChange={(e) => setForm({ ...form, assetClass: e.target.value as AssetClassKey })}>
                {assetClasses.map((c) => <option key={c.key} value={c.key}>{c.name}</option>)}
              </select>
            </Field>
            <Field label="Amount" htmlFor="h-amount" error={errs.amount} hint="Any currency. Used only to calculate proportions.">
              <input id="h-amount" className="input" inputMode="decimal" value={form.amount} aria-invalid={!!errs.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
            </Field>
            <Button type="submit" className="w-full"><Plus className="size-4" /> Add entry</Button>
          </form>
        </div>
      )}

      {tab === "markets" && <MarketsPanel />}

      {tab === "insights" && (
        <div>
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
            <p className="flex-1 text-sm text-muted">Insights are generated by transparent rules in your browser from your allocation.</p>
            {byClass.length > 0 && (
              <Link href={`/dashboard/assistant?${ledgerActive ? "agent=ledger&" : ""}prompt=${encodeURIComponent(`Here is my portfolio allocation${hasSample ? " (a sample portfolio)" : ""}: ${byClass.map((c) => `${c.name} ${Math.round(c.share * 100)}%`).join(", ")}. Explain the balance and the main risks in plain words. No personal investment advice.`)}`}
                className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-lime hover:text-lime-soft">Discuss this allocation{ledgerActive ? " with Ledger" : " with the Assistant"} →</Link>
            )}
          </div>
          {insights.length === 0 ? (
            <EmptyState icon={Lightbulb} title="No insights yet" text="Add portfolio entries to see observations about balance and risk." action={<Button variant="secondary" onClick={() => setTab("overview")}>Go to portfolio</Button>} />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {insights.map((i) => (
                <div key={i.title} className="card p-5">
                  <div className="flex items-center gap-2"><Sparkles className="size-4 text-lime" aria-hidden /><Badge tone={i.tone}>{i.tone === "warn" ? "Consider" : i.tone === "lime" ? "Strength" : "Note"}</Badge></div>
                  <h3 className="mt-3 font-semibold">{i.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{i.text}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "discovery" && (
        <div>
          <div className="mb-5 flex items-center gap-3">
            <label htmlFor="risk-f" className="text-sm text-muted">Risk level</label>
            <select id="risk-f" className="input w-48" value={risk} onChange={(e) => setRisk(e.target.value)}>
              <option value="all">All levels</option>
              <option value="lower">Lower (Low to Medium)</option>
              <option value="higher">Higher (Medium–High and above)</option>
            </select>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {assetClasses.filter((a) => risk === "all" || (risk === "lower" ? riskWeight[a.risk] <= 3 : riskWeight[a.risk] >= 4)).map((a) => (
              <div key={a.key} className="card p-5">
                <div className="flex items-center justify-between"><Radar className="size-5 text-lime" aria-hidden /><Badge tone={riskWeight[a.risk] >= 5 ? "warn" : "neutral"}>Risk: {a.risk}</Badge></div>
                <h3 className="mt-4 font-semibold">{a.name}</h3>
                <p className="mt-2 text-sm text-muted">{a.description}</p>
                <ul className="mt-4 flex flex-wrap gap-1.5">{a.considerations.map((c) => <li key={c} className="rounded-full border border-line px-2.5 py-0.5 text-xs text-muted">{c}</li>)}</ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "risk" && (
        <div className="grid gap-4 md:grid-cols-2">
          {[
            ["Volatility", "How much and how quickly an asset's value moves. Higher volatility means a wider range of outcomes over short periods."],
            ["Concentration", "Relying heavily on one asset, sector, or region. A single event can then have an outsized effect."],
            ["Liquidity", "How easily you can turn an asset into cash without a large loss in value. Property and some funds can be slow to sell."],
            ["Inflation", "Rising prices reduce purchasing power. Very safe holdings can lose real value over long periods."],
            ["Time horizon", "Money needed soon is usually exposed to less volatile assets. Longer horizons can tolerate more short-term movement."],
            ["Regulatory & custody", "Newer asset types can face changing rules and risks around how they are stored and protected."],
          ].map(([t, d]) => (
            <div key={t} className="card p-5"><ShieldAlert className="size-5 text-warn" aria-hidden /><h3 className="mt-3 font-semibold">{t}</h3><p className="mt-2 text-sm leading-relaxed text-muted">{d}</p></div>
          ))}
          <p className="text-xs text-subtle md:col-span-2">Educational information only, not personalised investment advice. Consult a licensed financial professional before making decisions.</p>
        </div>
      )}
    </div>
  );
}
