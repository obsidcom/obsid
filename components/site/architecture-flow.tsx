import { AppWindow, Coins, Database, Gauge, KeyRound, Layers, LineChart, Plug, Server, Sparkles, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface Stage { icon: LucideIcon; name: string; text: string; path: string }

const browser: Stage[] = [
  { icon: AppWindow, name: "Interface", text: "Pages, dashboard, and components.", path: "app/, components/" },
  { icon: Plug, name: "Client adapters", text: "Typed calls with shared loading and error handling.", path: "lib/client/" },
];
const server: Stage[] = [
  { icon: Server, name: "API routes", text: "Validate input and return a consistent response shape.", path: "app/api/" },
  { icon: Layers, name: "Service layer", text: "Chooses the provider for each service.", path: "lib/services/" },
];
const providers: { icon: LucideIcon; name: string; now: string; fallback: string }[] = [
  { icon: Sparkles, name: "AI", now: "Google Gemini, streamed", fallback: "Labelled simulated replies" },
  { icon: LineChart, name: "Market data", now: "Finnhub quotes", fallback: "Unavailable notice" },
  { icon: Gauge, name: "Rate limits", now: "Upstash Redis", fallback: "In-memory limiter" },
  { icon: KeyRound, name: "Accounts", now: "Supabase Auth (optional)", fallback: "Guest workspace" },
  { icon: Database, name: "Data", now: "Supabase sync", fallback: "Browser storage" },
  { icon: Coins, name: "Token", now: "$OBSID on X Layer", fallback: "OBSID works without it" },
];

function StageCard({ s }: { s: Stage }) {
  return (
    <div className="card card-hover relative p-5">
      <s.icon className="size-5 text-lime" aria-hidden />
      <p className="mt-4 font-display text-lg tracking-tight">{s.name}</p>
      <p className="mt-1 text-sm leading-relaxed text-muted">{s.text}</p>
      <p className="mt-3 font-mono text-[0.7rem] text-subtle">{s.path}</p>
    </div>
  );
}

/** Short link between stages: vertical on small screens, horizontal from lg up. */
function Connector() {
  return (
    <div className="relative flex h-8 shrink-0 items-center justify-center lg:h-auto lg:w-8" aria-hidden>
      <span className="h-full w-px bg-gradient-to-b from-lime/10 via-lime/60 to-lime/10 lg:h-px lg:w-full lg:bg-gradient-to-r" />
      <span className="pulse-soft absolute size-1.5 rounded-full bg-lime shadow-[0_0_8px_2px_rgba(245,245,245,.5)]" />
    </div>
  );
}

/** How a request travels through OBSID, and which implementation backs each service today. */
export function ArchitectureFlow() {
  return (
    <div>
      <div className="flex flex-col lg:flex-row lg:items-stretch">
        {/* Browser zone */}
        <div className="rounded-[1.5rem] border border-line p-3 lg:flex-[2]">
          <p className="px-2 pb-3 pt-1 text-[0.7rem] uppercase tracking-[0.2em] text-subtle">Browser</p>
          <div className="flex flex-col lg:flex-row">
            <div className="lg:flex-1"><StageCard s={browser[0]} /></div>
            <Connector />
            <div className="lg:flex-1"><StageCard s={browser[1]} /></div>
          </div>
        </div>

        <Connector />

        {/* Server zone: secrets boundary */}
        <div className="relative rounded-[1.5rem] border border-dashed border-lime/40 bg-lime/[0.02] p-3 lg:flex-[3]">
          <p className="flex items-center gap-2 px-2 pb-3 pt-1 text-[0.7rem] uppercase tracking-[0.2em] text-lime">
            <KeyRound className="size-3.5" aria-hidden /> Server · secrets stay here
          </p>
          <div className="flex flex-col lg:flex-row">
            <div className="lg:flex-1"><StageCard s={server[0]} /></div>
            <Connector />
            <div className="lg:flex-1"><StageCard s={server[1]} /></div>
          </div>
          <div className="relative flex h-8 items-center justify-center" aria-hidden>
            <span className="h-full w-px bg-gradient-to-b from-lime/10 via-lime/60 to-lime/10" />
            <span className="pulse-soft absolute size-1.5 rounded-full bg-lime shadow-[0_0_8px_2px_rgba(245,245,245,.5)]" />
          </div>
          <div>
            <div className="card p-4">
              <p className="text-[0.7rem] uppercase tracking-[0.2em] text-subtle">Providers</p>
              <ul className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {providers.map((p) => (
                  <li key={p.name} className="rounded-xl border border-line bg-ink/50 p-3">
                    <p className="flex items-center gap-2 text-sm font-medium"><p.icon className="size-4 text-lime" aria-hidden />{p.name}</p>
                    <p className="mt-2 flex items-center justify-between gap-2 text-xs">
                      <span className="text-fg">{p.now}</span>
                      <span className="rounded-full border border-lime/30 bg-lime/10 px-2 py-0.5 text-lime">In use</span>
                    </p>
                    <p className="mt-1.5 flex items-center justify-between gap-2 text-xs">
                      <span className="text-subtle">{p.fallback}</span>
                      <span className="rounded-full border border-line px-2 py-0.5 text-subtle">Fallback</span>
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
      <p className="mt-6 max-w-3xl text-sm leading-relaxed text-muted">
        Each service is behind an interface, and the server chooses the provider from its environment. If a provider is not configured or is unreachable, OBSID switches to the fallback and labels it, so nothing simulated is ever presented as live.
      </p>
    </div>
  );
}
