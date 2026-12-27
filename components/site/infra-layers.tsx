"use client";
import { motion, useReducedMotion } from "framer-motion";
import { AppWindow, Bot, Brain, ShieldCheck, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

const layers: { key: string; icon: LucideIcon; name: string; text: string }[] = [
  { key: "apps", icon: AppWindow, name: "Applications", text: "Assistant, workspace, agent studio, and finance: where people meet the network." },
  { key: "agents", icon: Bot, name: "Agents", text: "Focused execution with clear hand-offs, run and pause controls, and a full history." },
  { key: "intelligence", icon: Brain, name: "Intelligence", text: "Model access, context, and reasoning, shared by everything above it." },
  { key: "infra", icon: ShieldCheck, name: "Secure infrastructure", text: "Server-side secrets, a single auditable AI layer, and graceful fallbacks." },
];

const SPACING = 74;

export function InfraLayers() {
  const [active, setActive] = useState(3);
  const reduce = useReducedMotion();
  const top = (i: number) => 20 + i * SPACING;

  return (
    <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
      {/* Isometric stack */}
      <div className="relative mx-auto h-[370px] w-full max-w-[460px] [--s:200px] sm:h-[400px] sm:[--s:240px]" aria-hidden>
        <div className="glow-layer absolute inset-0 bg-[radial-gradient(50%_45%_at_50%_75%,rgba(245,245,245,0.12),transparent_70%)]" />
        {/* signal spine */}
        <div className="absolute left-1/2 w-px -translate-x-1/2 bg-gradient-to-b from-lime/0 via-lime/40 to-lime/0" style={{ top: `calc(${top(0)}px + var(--s) / 2)`, height: SPACING * 3 }} />
        {!reduce && [0, 1, 2].map((k) => (
          <motion.span key={k} className="absolute left-1/2 z-30 size-1.5 -translate-x-1/2 rounded-full bg-lime shadow-[0_0_10px_3px_rgba(245,245,245,.6)]"
            style={{ top: `calc(${top(0)}px + var(--s) / 2)` }}
            animate={{ y: [SPACING * 3, 0], opacity: [0, 1, 1, 0] }}
            transition={{ duration: 2.6, delay: k * 0.87, repeat: Infinity, ease: "easeInOut" }} />
        ))}
        {layers.map((l, i) => {
          const on = active === i;
          return (
            <div key={l.key} className="absolute left-1/2 size-[var(--s)]" style={{ top: top(i), zIndex: 20 - i, transform: "translateX(-50%) rotateX(60deg) rotateZ(-45deg)" }}>
              <div className={cn(
                "grid size-full place-items-center rounded-[28px] border transition-all duration-500",
                on ? "border-lime/70 bg-[#141414]/75 shadow-[0_0_60px_-6px_rgba(245,245,245,0.45)]" : "border-line-strong bg-surface/45 backdrop-blur-[2px]",
              )}
                style={{ backgroundImage: "linear-gradient(to right, rgba(255,255,255,.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,.035) 1px, transparent 1px)", backgroundSize: "24px 24px" }}>
                <l.icon className={cn("size-10 transition-colors duration-500", on ? "text-lime" : "text-subtle")} style={{ transform: "rotateZ(45deg)" }} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Layer list */}
      <ul className="divide-y divide-line border-y border-line">
        {layers.map((l, i) => {
          const on = active === i;
          return (
            <li key={l.key}>
              <button onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} onClick={() => setActive(i)} aria-pressed={on}
                className="group flex w-full items-start gap-4 py-5 text-left">
                <span className={cn("mt-1 grid size-8 shrink-0 place-items-center rounded-lg border transition-colors duration-300", on ? "border-lime/50 bg-lime/10 text-lime" : "border-line text-subtle")}>
                  <l.icon className="size-4" aria-hidden />
                </span>
                <span>
                  <span className={cn("block font-display text-lg tracking-tight transition-colors", on ? "text-fg" : "text-muted group-hover:text-fg")}>{l.name}</span>
                  <span className={cn("mt-1 block text-sm leading-relaxed transition-colors", on ? "text-muted" : "text-subtle")}>{l.text}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
