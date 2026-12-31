"use client";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Bot, Play, Square } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { statusMeta } from "@/components/site/agent-showcase";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { RichText } from "@/components/ui/rich-text";
import { aiClient, type AiMode } from "@/lib/client/ai";
import { createTypewriter } from "@/lib/client/typewriter";
import { seedAgents } from "@/lib/data/agents";
import { cn } from "@/lib/utils";

/** Suggested first requests. Editable; the run itself is a real call to the AI provider. */
const examples: Record<string, string> = {
  atlas: "Draft a friendly reply to a customer asking when their order will arrive. Keep it short.",
  lumen: "Summarise the main trade-offs of remote work for a small team, with open questions.",
  relay: "Plan the steps to launch a small product landing page in one week.",
  ledger: "Explain the trade-off between bonds and equities in plain language.",
  forge: "Design an API endpoint for saving user preferences, with TypeScript types.",
};

type Phase = "idle" | "running" | "done" | "error";

export function AgentConsole() {
  const [id, setId] = useState(seedAgents[0].id);
  const agent = seedAgents.find((a) => a.id === id)!;
  const [task, setTask] = useState(examples[id] ?? "");
  const [out, setOut] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [mode, setMode] = useState<AiMode | null>(null);
  const [error, setError] = useState("");
  const ctrl = useRef<AbortController | null>(null);

  // switching agents stops any run and loads that agent's suggested request
  useEffect(() => {
    ctrl.current?.abort();
    setTask(examples[id] ?? ""); setOut(""); setPhase("idle"); setMode(null); setError("");
  }, [id]);
  useEffect(() => () => ctrl.current?.abort(), []);

  const run = async () => {
    if (!task.trim() || phase === "running") return;
    const c = new AbortController(); ctrl.current = c;
    const tw = createTypewriter(setOut);
    setOut(""); setError(""); setMode(null); setPhase("running");
    try {
      const res = await aiClient.runAgentStream(
        { name: agent.name, category: agent.category, instructions: agent.instructions, capabilities: agent.capabilities, workflow: agent.workflow },
        task.trim(),
        { signal: c.signal, onMeta: (m) => setMode(m.mode), onDelta: (t) => tw.push(t) },
      );
      tw.push(res.text);
      await tw.finish();
      setMode(res.mode);
      if (!c.signal.aborted) setPhase("done");
    } catch (e) {
      tw.stop();
      if (c.signal.aborted) { setOut(tw.text); setPhase(tw.text ? "done" : "idle"); return; }
      setOut(tw.text);
      setError((e as Error).message || "The run couldn't finish. Try again in a moment.");
      setPhase("error");
    }
  };

  const running = phase === "running";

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

      <div className="card relative min-w-0 overflow-hidden p-5 sm:p-7 md:p-9">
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

            {agent.workflow && (
              <ol className="mt-6 flex flex-wrap gap-2" aria-label="Workflow">
                {agent.workflow.map((s, i) => (
                  <li key={s} className="rounded-full border border-line bg-ink/40 px-3 py-1 text-xs text-muted"><span className="mr-1.5 text-subtle">{i + 1}</span>{s}</li>
                ))}
              </ol>
            )}

            <form className="mt-6" onSubmit={(e) => { e.preventDefault(); void run(); }}>
              <label htmlFor="console-task" className="text-[0.7rem] uppercase tracking-[0.18em] text-subtle">Request</label>
              <textarea id="console-task" rows={2} maxLength={600} value={task} onChange={(e) => setTask(e.target.value)} disabled={running}
                className="input mt-2 w-full resize-none bg-ink/70 text-sm leading-relaxed" />
              <div className="mt-3 flex flex-wrap items-center gap-3">
                {running ? (
                  <Button type="button" variant="secondary" size="sm" onClick={() => ctrl.current?.abort()}><Square className="size-3.5" /> Stop</Button>
                ) : (
                  <Button type="submit" size="sm" disabled={!task.trim()}><Play className="size-3.5" /> Run {agent.name}</Button>
                )}
                {mode && <Badge tone={mode === "live" ? "lime" : "info"}>{mode === "live" ? "Live AI" : "Simulated (no AI provider connected)"}</Badge>}
              </div>
            </form>

            {(out || running || error) && (
              <div className="mt-5 max-h-[26rem] overflow-y-auto rounded-xl border border-line bg-ink/60 p-4 text-sm" aria-live="polite" aria-busy={running}>
                {out ? <RichText text={running ? `${out}▍` : out} /> : running ? <p className="text-subtle">{agent.name} is working…</p> : null}
                {error && <p role="alert" className="mt-3 text-sm text-danger">{error}</p>}
              </div>
            )}

            <div className="mt-8 flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-subtle">Runs this agent&apos;s real instructions. Save results and history in the dashboard.</p>
              <ButtonLink href={`/dashboard/agents/${agent.id}`} variant="secondary" size="sm">Open {agent.name} <ArrowRight className="size-3.5" /></ButtonLink>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
