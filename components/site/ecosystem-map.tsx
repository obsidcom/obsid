"use client";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Bot, Brain, Server, Wallet, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LogoMark } from "@/components/site/logo";
import { cn } from "@/lib/utils";

interface EcoNode {
  key: string; label: string; icon: LucideIcon; href: string; tagline: string; text: string;
  x: number; y: number; services: { label: string; href: string }[];
}

const nodes: EcoNode[] = [
  { key: "intelligence", label: "AI Intelligence", icon: Brain, href: "/intelligence", x: 50, y: 13, tagline: "The reasoning layer",
    text: "Understands context and powers every assistant and agent in the network.",
    services: [{ label: "AI Assistant", href: "/dashboard/assistant" }, { label: "Document summaries", href: "/dashboard/workspace?tab=documents" }] },
  { key: "agents", label: "AI Agents", icon: Bot, href: "/agents", x: 87, y: 50, tagline: "Intelligence in motion",
    text: "Focused agents that turn intelligence into action: researching, planning, and automating work.",
    services: [{ label: "Agent Studio", href: "/dashboard/agents" }, { label: "Build an agent", href: "/dashboard/agents/new" }] },
  { key: "finance", label: "AI Finance", icon: Wallet, href: "/finance", x: 50, y: 87, tagline: "Calm financial clarity",
    text: "Explainable financial tools that use the same intelligence to clarify balance and risk.",
    services: [{ label: "Finance Intelligence", href: "/dashboard/finance" }, { label: "Ledger agent", href: "/dashboard/agents/ledger" }] },
  { key: "infrastructure", label: "Infrastructure", icon: Server, href: "/infrastructure", x: 13, y: 50, tagline: "The secure foundation",
    text: "Service adapters, server-side secrets, and the architecture underneath everything.",
    services: [{ label: "Architecture", href: "/infrastructure#architecture" }, { label: "Documentation", href: "/docs" }] },
];

const C = { x: 50, y: 50 };
/** Curved link between two outer nodes, bowing away from the centre. */
const arc = (a: EcoNode, b: EcoNode) => {
  const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
  const cx = C.x + (mx - C.x) * 1.45, cy = C.y + (my - C.y) * 1.45;
  return `M${a.x} ${a.y} Q${cx} ${cy} ${b.x} ${b.y}`;
};
const spoke = (n: EcoNode) => `M${n.x} ${n.y} L${C.x} ${C.y}`;
const ring = nodes.map((n, i) => ({ a: n, b: nodes[(i + 1) % nodes.length] }));

export function EcosystemMap() {
  const router = useRouter();
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const [hovering, setHovering] = useState(false);
  const [launching, setLaunching] = useState<string | null>(null);
  const current = nodes[active];

  // Gentle auto-tour while the visitor isn't interacting
  useEffect(() => {
    if (hovering || reduce || launching) return;
    const t = setInterval(() => setActive((i) => (i + 1) % nodes.length), 4200);
    return () => clearInterval(t);
  }, [hovering, reduce, launching]);

  const open = (n: EcoNode) => {
    setLaunching(n.key);
    setTimeout(() => router.push(n.href), reduce ? 0 : 320);
  };

  const isLit = (k: string) => current.key === k;

  return (
    <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
      <div className="relative mx-auto aspect-square w-full max-w-[560px]" onMouseEnter={() => setHovering(true)} onMouseLeave={() => setHovering(false)}>
        <div className="glow-layer absolute inset-[8%] rounded-full bg-[radial-gradient(closest-side,rgba(245,245,245,0.13),transparent)]" aria-hidden />

        <svg viewBox="0 0 100 100" className="absolute inset-0 size-full overflow-visible" aria-hidden>
          <defs>
            <radialGradient id="eco-core"><stop offset="0" stopColor="#f5f5f5" stopOpacity=".35" /><stop offset="1" stopColor="#f5f5f5" stopOpacity="0" /></radialGradient>
          </defs>
          <circle cx="50" cy="50" r="37" fill="none" stroke="var(--color-line)" strokeWidth=".18" />
          <circle cx="50" cy="50" r="46" fill="none" stroke="var(--color-line)" strokeWidth=".12" strokeDasharray=".6 1.8" className="eco-orbit" />
          <circle cx="50" cy="50" r="16" fill="url(#eco-core)" />

          {ring.map(({ a, b }) => {
            const on = isLit(a.key) || isLit(b.key);
            return <path key={`${a.key}-${b.key}`} d={arc(a, b)} fill="none" stroke={on ? "#f5f5f5" : "var(--color-line-strong)"} strokeOpacity={on ? 0.55 : 0.7} strokeWidth={on ? 0.32 : 0.2} style={{ transition: "all .5s" }} />;
          })}
          <path d={`M${nodes[0].x} ${nodes[0].y} Q 72 50 ${nodes[2].x} ${nodes[2].y}`} fill="none" stroke="var(--color-line)" strokeWidth=".15" strokeDasharray=".8 1.6" />
          <path d={`M${nodes[3].x} ${nodes[3].y} Q 50 28 ${nodes[1].x} ${nodes[1].y}`} fill="none" stroke="var(--color-line)" strokeWidth=".15" strokeDasharray=".8 1.6" />

          {nodes.map((n) => (
            <path key={`sp-${n.key}`} d={spoke(n)} stroke={isLit(n.key) ? "#f5f5f5" : "var(--color-line-strong)"} strokeOpacity={isLit(n.key) ? 0.85 : 0.5}
              strokeWidth={isLit(n.key) ? 0.4 : 0.2} className="flow-line" style={{ transition: "all .5s" }} />
          ))}

          {!reduce && nodes.map((n, i) => (
            <circle key={`sig-${n.key}`} r={isLit(n.key) ? 0.75 : 0.45} fill="#ffffff" opacity={isLit(n.key) ? 1 : 0.5}>
              <animateMotion dur={isLit(n.key) ? "1.8s" : "3.6s"} begin={`${i * 0.6}s`} repeatCount="indefinite" path={spoke(n)} />
            </circle>
          ))}
          {!reduce && ring.map(({ a, b }, i) => (
            <circle key={`rs-${a.key}`} r=".4" fill="#f5f5f5" opacity=".6">
              <animateMotion dur="5.5s" begin={`${i * 1.3}s`} repeatCount="indefinite" path={arc(a, b)} />
            </circle>
          ))}
        </svg>

        <Link href="/dashboard" aria-label="Open the OBSID dashboard"
          className="group absolute left-1/2 top-1/2 grid size-[21%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-line-strong bg-surface shadow-[0_0_70px_-12px_rgba(245,245,245,0.55)] transition-all duration-500 hover:border-lime/50">
          <span className="pulse-soft absolute inset-[-10%] rounded-full border border-lime/15" aria-hidden />
          <LogoMark className="size-[46%] transition-transform duration-500 group-hover:scale-110" />
        </Link>

        {nodes.map((n, i) => {
          const on = isLit(n.key);
          return (
            <button key={n.key} type="button"
              onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} onClick={() => open(n)}
              aria-label={`${n.label}: open page`}
              style={{ left: `${n.x}%`, top: `${n.y}%` }}
              className="group absolute z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-2 outline-none">
              <span className="relative">
                {launching === n.key && !reduce && (
                  <motion.span className="absolute inset-0 rounded-full border border-lime" initial={{ scale: 1, opacity: 0.8 }} animate={{ scale: 2.6, opacity: 0 }} transition={{ duration: 0.45 }} aria-hidden />
                )}
                <span className={cn(
                  "relative grid size-[3.4rem] place-items-center rounded-full border backdrop-blur-sm transition-all duration-500 sm:size-[4.25rem]",
                  on ? "scale-110 border-lime/70 bg-lime/15 text-lime shadow-[0_0_40px_-6px_rgba(245,245,245,0.65)]" : "border-line-strong bg-surface/90 text-muted group-hover:text-fg",
                  "group-focus-visible:ring-2 group-focus-visible:ring-lime group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-base",
                )}>
                  <n.icon className="size-5 sm:size-6" aria-hidden />
                </span>
              </span>
              <span className={cn("whitespace-nowrap rounded-full bg-base/85 px-2.5 py-0.5 text-[0.72rem] font-medium backdrop-blur-sm transition-colors sm:text-sm", on ? "text-fg" : "text-muted")}>{n.label}</span>
            </button>
          );
        })}
      </div>

      <div aria-live="polite" className="min-h-[300px]">
        <div className="mb-4 flex gap-1.5" aria-hidden>
          {nodes.map((n, i) => <span key={n.key} className={cn("h-0.5 flex-1 rounded-full transition-colors duration-500", i === active ? "bg-lime" : "bg-line-strong")} />)}
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={current.key} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }} className="card p-6 md:p-7">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl border border-lime/30 bg-lime/10 text-lime"><current.icon className="size-5" aria-hidden /></span>
              <div>
                <p className="text-[0.7rem] uppercase tracking-[0.16em] text-subtle">{current.tagline}</p>
                <h3 className="font-display text-xl font-medium tracking-tight">{current.label}</h3>
              </div>
            </div>
            <p className="mt-4 leading-relaxed text-muted">{current.text}</p>
            <ul className="mt-5 divide-y divide-line border-y border-line">
              {current.services.map((s) => (
                <li key={s.href}>
                  <Link href={s.href} className="group flex items-center justify-between py-2.5 text-sm text-muted transition-colors hover:text-fg">
                    {s.label}<ArrowRight className="size-3.5 text-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-lime" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
            <button onClick={() => open(current)} className="group mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-lime hover:text-lime-soft">
              Open {current.label} <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </button>
          </motion.div>
        </AnimatePresence>
        <p className="mt-4 text-xs text-subtle">Select a node to open its page. The core opens the dashboard.</p>
      </div>
    </div>
  );
}
