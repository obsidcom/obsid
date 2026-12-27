"use client";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const classes = [
  { key: "cash", label: "Cash", tone: "bg-lime/25" },
  { key: "bonds", label: "Bonds", tone: "bg-lime/45" },
  { key: "realestate", label: "Real estate", tone: "bg-lime/65" },
  { key: "equities", label: "Equities", tone: "bg-lime" },
] as const;

/** Illustrative sample profiles — shapes only, never shown as figures. */
const profiles = [
  {
    key: "steady", name: "Steady", position: 0.15,
    shape: { cash: 30, bonds: 45, realestate: 10, equities: 15 },
    insight: "Most of this sample sits in stable holdings. It moves less day to day, but may grow slowly and lose ground to inflation over long periods.",
  },
  {
    key: "balanced", name: "Balanced", position: 0.5,
    shape: { cash: 15, bonds: 30, realestate: 15, equities: 40 },
    insight: "Growth and stability share the load. Swings are moderate, and no single asset class dominates the outcome.",
  },
  {
    key: "growth", name: "Growth", position: 0.85,
    shape: { cash: 5, bonds: 10, realestate: 15, equities: 70 },
    insight: "Growth assets lead. Expect larger ups and downs along the way. This usually suits longer time horizons and higher comfort with movement.",
  },
] as const;

export function FinanceExperience() {
  const [p, setP] = useState<(typeof profiles)[number]["key"]>("balanced");
  const profile = profiles.find((x) => x.key === p)!;

  return (
    <div className="card relative overflow-hidden">
      <div className="glow-layer pointer-events-none absolute -right-32 -top-32 size-96 bg-[radial-gradient(closest-side,rgba(245,245,245,0.10),transparent)]" aria-hidden />

      <div className="relative flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-7">
        <p className="text-sm text-muted">Portfolio overview</p>
        <Badge tone="info">Sample profiles</Badge>
      </div>

      <div className="relative p-5 sm:p-7">
        <div role="radiogroup" aria-label="Sample profile" className="inline-flex rounded-full border border-line bg-ink/60 p-1">
          {profiles.map((x) => (
            <button key={x.key} role="radio" aria-checked={p === x.key} onClick={() => setP(x.key)}
              className={cn("relative rounded-full px-4 py-1.5 text-sm transition-colors", p === x.key ? "text-ink" : "text-muted hover:text-fg")}>
              {p === x.key && <motion.span layoutId="fin-pill" className="absolute inset-0 rounded-full bg-lime" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
              <span className="relative">{x.name}</span>
            </button>
          ))}
        </div>

        {/* Allocation shape */}
        <div className="mt-8 flex h-14 gap-1 overflow-hidden rounded-2xl" role="img" aria-label={`${profile.name} sample allocation shape`}>
          {classes.map((c) => (
            <motion.div key={c.key} className={cn("h-full rounded-xl", c.tone)} animate={{ flexGrow: profile.shape[c.key] }} initial={false}
              transition={{ type: "spring", stiffness: 120, damping: 22 }} style={{ flexBasis: 0 }} />
          ))}
        </div>
        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
          {classes.map((c) => (
            <li key={c.key} className="flex items-center gap-2 text-sm text-muted"><span className={cn("size-2 rounded-full", c.tone)} aria-hidden />{c.label}</li>
          ))}
        </ul>

        {/* Temperament */}
        <div className="mt-9">
          <div className="flex justify-between text-xs text-subtle"><span>Steadier</span><span>More movement</span></div>
          <div className="relative mt-3 h-px bg-gradient-to-r from-line-strong via-lime/50 to-lime">
            <motion.span className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-base bg-lime shadow-[0_0_14px_3px_rgba(245,245,245,.45)]"
              animate={{ left: `${profile.position * 100}%` }} transition={{ type: "spring", stiffness: 140, damping: 20 }} aria-hidden />
          </div>
        </div>

        {/* Insight */}
        <div className="mt-9 rounded-2xl border border-line bg-ink/60 p-5">
          <p className="flex items-center gap-2 text-sm font-medium text-lime"><Sparkles className="size-4" aria-hidden /> AI insight</p>
          <AnimatePresence mode="wait">
            <motion.p key={profile.key} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.3 }}
              className="mt-2.5 text-sm leading-relaxed text-muted" aria-live="polite">
              {profile.insight}
            </motion.p>
          </AnimatePresence>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-subtle">Illustrative shapes. No real holdings, prices, or advice.</p>
          <Link href="/dashboard/finance" className="inline-flex items-center gap-1.5 text-sm font-medium text-lime hover:text-lime-soft">
            Try with your own entries <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
