"use client";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/site/reveal";
import { token } from "@/lib/site";
import { cn } from "@/lib/utils";

/** $OBSID token section: ticker, chain, and the launchpad page. No address or token figures are shown. */
export function TokenBand({ className }: { className?: string }) {
  return (
    <section id="token" aria-labelledby="token-h" className={cn("relative py-20 md:py-28", className)}>
      <div className="container-x">
        <Reveal className="card relative mx-auto max-w-4xl overflow-hidden p-7 sm:p-10">
          <div className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-[radial-gradient(closest-side,rgba(245,245,245,0.10),transparent)]" aria-hidden />
          <div className="relative flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="eyebrow flex items-center gap-3"><span className="h-px w-6 bg-lime/70" aria-hidden />Token</p>
              <h2 id="token-h" className="mt-4 font-display text-4xl font-medium tracking-tight sm:text-5xl">{token.ticker}</h2>
              <p className="mt-3 max-w-md text-muted">The community token of OBSID, live on {token.chain}. Launched on {token.launchpad.label}.</p>
            </div>
            <a href={token.launchpad.href} target="_blank" rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-fg px-5 py-2.5 text-sm font-medium text-ink transition-opacity hover:opacity-90 md:self-auto">
              View on {token.launchpad.label} <ArrowUpRight className="size-4" aria-hidden />
            </a>
          </div>
          <div className="relative mt-8 flex flex-wrap items-center gap-3 text-sm">
            <span className="inline-flex items-center gap-2 rounded-full border border-line px-3.5 py-1.5 text-muted"><span className="size-1.5 rounded-full bg-lime" aria-hidden />Chain · {token.chain}</span>
          </div>
          <p className="relative mt-6 text-xs leading-relaxed text-subtle">
            {token.ticker} is a community token and is not required to use OBSID. Nothing on this site is financial advice, and crypto assets can lose all of their value.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
