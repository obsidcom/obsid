"use client";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Brain, MessagesSquare, Network, Repeat, type LucideIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface Capability { key: string; icon: LucideIcon; title: string; text: string; ring: number }

const capabilities: Capability[] = [
  { key: "systems", icon: Brain, title: "Intelligent systems", text: "A reasoning core that works through problems step by step, instead of matching keywords.", ring: 0 },
  { key: "context", icon: MessagesSquare, title: "Context-aware interactions", text: "The first layer around the core keeps the thread of a conversation, so follow-ups feel natural.", ring: 1 },
  { key: "adaptive", icon: Repeat, title: "Adaptive technology", text: "Behaviour adjusts to the task, the agent's purpose, and your preferences, without starting over.", ring: 2 },
  { key: "connected", icon: Network, title: "Connected intelligence", text: "The outer layer links assistants, agents, and applications, so every part benefits from the rest.", ring: 3 },
];

const rings = [
  { r: 0, count: 0, dur: 0 },
  { r: 78, count: 3, dur: 46 },
  { r: 128, count: 5, dur: 70 },
  { r: 176, count: 8, dur: 95 },
];

const point = (r: number, i: number, n: number, offset = 0) => {
  const a = ((360 / n) * i + offset) * (Math.PI / 180);
  return { x: 200 + r * Math.cos(a), y: 200 + r * Math.sin(a) };
};

function Core({ active }: { active: number }) {
  return (
    <svg viewBox="0 0 400 400" className="size-full overflow-visible" aria-hidden>
      <defs>
        <radialGradient id="core-g">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".45" stopColor="#f5f5f5" />
          <stop offset="1" stopColor="#f5f5f5" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="halo-g">
          <stop offset="0" stopColor="#f5f5f5" stopOpacity=".22" />
          <stop offset="1" stopColor="#f5f5f5" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="200" cy="200" r="200" fill="url(#halo-g)" className="glow-layer" />

      {rings.slice(1).map((ring, idx) => {
        const i = idx + 1;
        const on = active === i || (active === 3 && i < 3);
        const nodes = Array.from({ length: ring.count }, (_, k) => point(ring.r, k, ring.count, i * 17));
        return (
          <g
            key={i}
            className="orbit"
            style={{ animationDuration: `${ring.dur}s`, animationDirection: i % 2 ? "normal" : "reverse" }}
          >
            <circle cx="200" cy="200" r={ring.r} fill="none" stroke={on ? "rgba(245,245,245,.45)" : "var(--color-line-strong)"} strokeWidth={on ? 1 : 0.6}
              strokeDasharray={i === 3 ? "2 6" : undefined} style={{ transition: "stroke .5s" }} />
            {/* spokes to the core for the active layer */}
            {nodes.map((p, k) => (
              <line key={`s${k}`} x1="200" y1="200" x2={p.x} y2={p.y} stroke="#f5f5f5" strokeWidth=".6"
                strokeOpacity={active === i ? 0.35 : 0} style={{ transition: "stroke-opacity .6s" }} />
            ))}
            {/* outer layer cross-links when "connected" is active */}
            {i === 3 && nodes.map((p, k) => {
              const q = point(rings[2].r, k % rings[2].count, rings[2].count, 2 * 17);
              return <line key={`c${k}`} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke="#f5f5f5" strokeWidth=".5" strokeOpacity={active === 3 ? 0.3 : 0} style={{ transition: "stroke-opacity .6s" }} />;
            })}
            {nodes.map((p, k) => (
              <g key={`n${k}`}>
                <circle cx={p.x} cy={p.y} r={on ? 9 : 0} fill="url(#core-g)" opacity=".35" style={{ transition: "r .5s" }} />
                <circle cx={p.x} cy={p.y} r={on ? 3.2 : 2.2} fill={on ? "#ffffff" : "#737373"} style={{ transition: "all .5s" }} />
              </g>
            ))}
          </g>
        );
      })}

      <circle cx="200" cy="200" r="46" fill="url(#core-g)" className={active === 0 ? "core-pulse core-pulse-strong" : "core-pulse"} />
      <circle cx="200" cy="200" r="15" fill="#0e0e0e" stroke="#f5f5f5" strokeWidth="1.2" />
      <circle cx="200" cy="200" r="4.5" fill="#f5f5f5" />
    </svg>
  );
}

export function IntelligenceCore() {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!auto || reduce) return;
    const t = setInterval(() => setActive((a) => (a + 1) % capabilities.length), 5200);
    return () => clearInterval(t);
  }, [auto, reduce]);

  const choose = (i: number) => { setActive(i); setAuto(false); };

  return (
    <div className="grid items-center gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
      <div className="order-2 lg:order-1" onMouseEnter={() => setAuto(false)}>
        <ul className="relative border-l border-line">
          {capabilities.map((c, i) => {
            const on = active === i;
            return (
              <li key={c.key} className="relative">
                {on && <motion.span layoutId="cap-bar" className="absolute -left-px top-0 h-full w-px bg-lime shadow-[0_0_12px_rgba(245,245,245,.8)]" aria-hidden />}
                <button onClick={() => choose(i)} aria-pressed={on} className="group w-full py-5 pl-6 text-left md:pl-8">
                  <span className="flex items-center gap-3">
                    <c.icon className={cn("size-[18px] transition-colors duration-300", on ? "text-lime" : "text-subtle group-hover:text-muted")} aria-hidden />
                    <span className={cn("font-display text-lg tracking-tight transition-colors duration-300 md:text-xl", on ? "text-fg" : "text-muted group-hover:text-fg")}>{c.title}</span>
                  </span>
                  <AnimatePresence initial={false}>
                    {on && (
                      <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden pl-[30px] text-sm leading-relaxed text-muted md:text-[0.95rem]">
                        <span className="block pt-2.5">{c.text}</span>
                      </motion.p>
                    )}
                  </AnimatePresence>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="relative order-1 mx-auto aspect-square w-full max-w-[460px] lg:order-2">
        <Core active={active} />
        <AnimatePresence mode="wait">
          <motion.p key={active} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.35 }}
            className="absolute inset-x-0 -bottom-2 text-center text-xs uppercase tracking-[0.22em] text-subtle">
            {["Reasoning core", "Context layer", "Adaptive layer", "Connection layer"][active]}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}
