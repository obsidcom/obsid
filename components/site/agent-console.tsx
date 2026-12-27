"use client";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Bot, CornerDownRight, FileText } from "lucide-react";
import { useEffect, useState } from "react";
import { statusMeta } from "@/components/site/agent-showcase";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { seedAgents } from "@/lib/data/agents";
import { cn } from "@/lib/utils";

/** Illustrative flows: what each starter agent does with a typical request. Not real output. */
const flows: Record<string, { input: string; steps: string[]; output: string }> = {
  atlas: { input: "Draft a friendly reply to a customer asking when their order will arrive.", steps: ["Reads the request and its tone", "Asks for missing details if needed", "Drafts a clear, warm reply"], output: "Draft reply, ready to review" },
  lumen: { input: "Summarise a long product brief before tomorrow's review.", steps: ["Reads the full document", "Extracts key points and open questions", "Suggests practical next steps"], output: "Structured research notes" },
  relay: { input: "Prepare everything we need for a product launch.", steps: ["Breaks the goal into ordered steps", "Adds inputs, outputs, and checkpoints", "Hands tasks to your workspace"], output: "Workflow plan with checkpoints" },
  ledger: { input: "Explain the trade-off between bonds and equities.", steps: ["Explains each concept plainly", "Highlights risks and trade-offs", "Notes that it's educational, not advice"], output: "Plain-language explanation" },
  forge: { input: "Design an endpoint for saving user preferences.", steps: ["Proposes the data shape", "Writes TypeScript types", "Covers validation and error handling"], output: "Integration specification" },
};

export function AgentConsole() {
  const [id, setId] = useState(seedAgents[0].id);
  const [step, setStep] = useState(0);
  const reduce = useReducedMotion();
  const agent = seedAgents.find((a) => a.id === id)!;
  const flow = flows[id];

  useEffect(() => {
    setStep(0);
    if (reduce) { setStep(flow.steps.length); return; }
    const t = setInterval(() => setStep((s) => (s >= flow.steps.length + 1 ? 0 : s + 1)), 1300);
    return () => clearInterval(t);
  }, [id, flow.steps.length, reduce]);

  const done = step > flow.steps.length - 1;

  return (
    <div className="grid gap-4 lg:grid-cols-[300px_1fr] lg:gap-6">
      {/* Selector: horizontal on mobile, vertical list on desktop */}
      <div role="tablist" aria-label="Agents" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
        {seedAgents.map((a) => {
          const on = a.id === id;
          return (
            <button key={a.id} role="tab" aria-selected={on} onClick={() => setId(a.id)}
              className={cn("relative flex shrink-0 items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-colors duration-300 lg:px-5 lg:py-4",
                on ? "border-lime/40 bg-surface" : "border-line bg-transparent hover:border-line-strong hover:bg-surface/50")}>
              <span className={cn("grid size-9 place-items-center rounded-xl border transition-colors", on ? "border-lime/50 bg-lime/10 text-lime" : "border-line text-subtle")}>
                <Bot className="size-4" aria-hidden />
              </span>
              <span className="pr-2">
                <span className={cn("block font-medium", on ? "text-fg" : "text-muted")}>{a.name}</span>
                <span className="block text-xs text-subtle">{a.category}</span>
              </span>
              <span className={cn("ml-auto hidden size-1.5 rounded-full lg:block", a.status === "active" ? "bg-lime" : a.status === "paused" ? "bg-warn" : "bg-line-strong")} aria-hidden />
            </button>
          );
        })}
      </div>

      <div className="card relative overflow-hidden p-5 sm:p-7 md:p-9">
        <div className="grid-bg pointer-events-none absolute inset-0 opacity-40" aria-hidden />
        <AnimatePresence mode="wait">
          <motion.div key={id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.35 }} className="relative">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-2xl font-medium tracking-tight md:text-3xl">{agent.name}</h3>
                <p className="mt-1 max-w-md text-sm text-muted">{agent.summary}</p>
              </div>
              <Badge tone={statusMeta[agent.status].tone} dot={agent.status === "active"}>{statusMeta[agent.status].label}</Badge>
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-[1fr_auto_1fr] md:items-stretch">
              <div className="rounded-xl border border-line bg-ink/70 p-4">
                <p className="text-[0.7rem] uppercase tracking-[0.18em] text-subtle">Example request</p>
                <p className="mt-2 text-sm leading-relaxed">{flow.input}</p>
              </div>

              <div className="relative flex items-center justify-center md:w-14" aria-hidden>
                <div className="h-8 w-px bg-line-strong md:h-px md:w-full" />
                {!reduce && (
                  <motion.span className="absolute size-1.5 rounded-full bg-lime shadow-[0_0_8px_2px_rgba(245,245,245,.6)]"
                    animate={{ opacity: [0, 1, 0] }} transition={{ duration: 1.3, repeat: Infinity }} />
                )}
              </div>

              <ol className="space-y-2.5 rounded-xl border border-line bg-ink/40 p-4">
                {flow.steps.map((s, i) => {
                  const lit = step > i;
                  const current = step === i + 1 && !reduce;
                  return (
                    <li key={s} className="flex items-center gap-3 text-sm">
                      <span className={cn("grid size-5 shrink-0 place-items-center rounded-full border transition-all duration-500",
                        lit ? "border-lime/70 bg-lime/15" : "border-line-strong")}>
                        <span className={cn("size-1.5 rounded-full transition-colors duration-500", lit ? "bg-lime" : "bg-transparent", current && "pulse-soft")} />
                      </span>
                      <span className={cn("transition-colors duration-500", lit ? "text-fg" : "text-subtle")}>{s}</span>
                    </li>
                  );
                })}
              </ol>
            </div>

            <div className={cn("mt-4 flex items-center gap-3 rounded-xl border px-4 py-3 text-sm transition-all duration-500",
              done ? "border-lime/40 bg-lime/[0.06] text-fg" : "border-line text-subtle")}>
              <CornerDownRight className={cn("size-4", done ? "text-lime" : "")} aria-hidden />
              <FileText className="size-4" aria-hidden />
              {flow.output}
            </div>

            <div className="mt-8 flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-subtle">Illustrative flow. Run the agent in the dashboard to see real results.</p>
              <ButtonLink href={`/dashboard/agents/${agent.id}`} variant="secondary" size="sm">Open {agent.name} <ArrowRight className="size-3.5" /></ButtonLink>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
