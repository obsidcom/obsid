"use client";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Bot, Check, ChevronDown, Copy, History, MessagesSquare, Pause, Pencil, Play, RotateCcw, Settings2, Square, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { WorkflowPreview } from "@/components/dashboard/agent-builder";
import { CinematicScene } from "@/components/site/cinematic-scene";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { DemoNotice } from "@/components/ui/demo-notice";
import { EmptyState } from "@/components/ui/empty-state";
import { Modal } from "@/components/ui/modal";
import { RichText } from "@/components/ui/rich-text";
import { StatusDot } from "@/components/ui/status-dot";
import { Tabs } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/toast";
import { aiClient } from "@/lib/client/ai";
import { isAbort } from "@/lib/client/http";
import { workflowTemplates, type AgentRun } from "@/lib/data/agents";
import { useStore } from "@/lib/store";
import { useAiStatus } from "@/lib/use-ai-status";
import { cn, timeAgo, uid } from "@/lib/utils";

type Tab = "run" | "history" | "config";
type RunFilter = "all" | AgentRun["status"];
const statusLabel = { active: "Active", paused: "Paused", draft: "Draft" } as const;
const runTone = { completed: "lime", failed: "danger", cancelled: "neutral" } as const;

const examples: Record<string, string[]> = {
  Assistant: ["Draft a reply to a customer asking about delivery", "Help me prepare for a team meeting"],
  Research: ["Summarise the notes from our product review", "What should we research before launching?"],
  Automation: ["Plan the workflow for a product launch", "Prepare an onboarding process for new hires"],
  Finance: ["Explain the trade-off between bonds and equities", "What is diversification?"],
  Developer: ["Design an endpoint for saving user preferences", "Sketch types for a task API"],
};

export function AgentDetailView({ id }: { id: string }) {
  const { state, ready, update, log } = useStore();
  const live = useAiStatus();
  const toast = useToast();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("run");
  const [input, setInput] = useState("");
  const [inputErr, setInputErr] = useState("");
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(-1);
  const [lastRunId, setLastRunId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [filter, setFilter] = useState<RunFilter>("all");
  const [expanded, setExpanded] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => () => { abortRef.current?.abort(); if (tickRef.current) clearInterval(tickRef.current); }, []);

  const agent = state.agents.find((a) => a.id === id);
  const runs = state.runs.filter((r) => r.agentId === id);

  if (!ready) return <div className="mx-auto max-w-5xl space-y-4"><div className="card h-40 animate-pulse" /><div className="card h-72 animate-pulse" /></div>;
  if (!agent)
    return (
      <div className="mx-auto max-w-5xl">
        <EmptyState icon={Bot} title="Agent not found" text="It may have been deleted, or the link is incorrect." action={<Link href="/dashboard/agents" className="text-sm text-lime">Back to agents</Link>} />
      </div>
    );

  const workflow = agent.workflow?.length ? agent.workflow : workflowTemplates[agent.category];
  const lastRun = runs.find((r) => r.id === lastRunId);
  const filtered = runs.filter((r) => filter === "all" || r.status === filter);

  const saveRun = (run: Omit<AgentRun, "id" | "agentId" | "finishedAt">) => {
    const full: AgentRun = { ...run, id: uid("run"), agentId: agent.id, finishedAt: new Date().toISOString() };
    update((s) => ({ ...s, runs: [full, ...s.runs].slice(0, 200) }));
    setLastRunId(full.id);
    return full;
  };

  const run = async (e: React.FormEvent) => {
    e.preventDefault();
    if (agent.status !== "active" || running) return;
    const task = input.trim();
    if (task.length < 3) return setInputErr("Describe the task for this run.");
    setRunning(true);
    setLastRunId(null);
    setProgress(0);
    tickRef.current = setInterval(() => setProgress((p) => Math.min(p + 1, workflow.length - 1)), 380);
    const startedAt = new Date().toISOString();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    try {
      const res = await aiClient.runAgent({ name: agent.name, category: agent.category, instructions: agent.instructions, capabilities: agent.capabilities, workflow }, task, ctrl.signal);
      setProgress(workflow.length);
      saveRun({ input: task, output: res.text, mode: res.mode, status: "completed", startedAt });
      log(`${agent.name} ${res.mode === "live" ? "completed a run" : "completed a simulated run"}`);
      toast({ title: res.mode === "live" ? "Run completed" : "Simulated run recorded", tone: res.mode === "live" ? "success" : "info" });
      setInput("");
    } catch (err) {
      const cancelled = isAbort(err);
      setProgress(-1);
      saveRun({ input: task, output: cancelled ? "Run cancelled before completion." : (err as Error).message, mode: live ? "live" : "simulated", status: cancelled ? "cancelled" : "failed", startedAt });
      toast({ tone: cancelled ? "info" : "error", title: cancelled ? "Run cancelled" : "Run failed", text: cancelled ? undefined : (err as Error).message });
    } finally {
      if (tickRef.current) clearInterval(tickRef.current);
      setRunning(false);
      abortRef.current = null;
    }
  };

  const setStatus = (status: "active" | "paused") => {
    update((s) => ({ ...s, agents: s.agents.map((a) => (a.id === id ? { ...a, status } : a)) }));
    log(`${agent.name} ${status === "active" ? "activated" : "paused"}`);
    toast({ tone: status === "active" ? "success" : "info", title: `${agent.name} ${status === "active" ? "activated" : "paused"}` });
  };

  const remove = () => {
    update((s) => ({ ...s, agents: s.agents.filter((a) => a.id !== id), runs: s.runs.filter((r) => r.agentId !== id) }));
    log(`Agent deleted: ${agent.name}`);
    toast({ tone: "info", title: `${agent.name} deleted` });
    router.push("/dashboard/agents");
  };

  const clearHistory = () => {
    update((s) => ({ ...s, runs: s.runs.filter((r) => r.agentId !== id) }));
    setClearing(false);
    toast({ tone: "info", title: "Execution history cleared" });
  };

  const copy = async (text: string) => {
    try { await navigator.clipboard.writeText(text); toast({ title: "Output copied" }); } catch { toast({ tone: "error", title: "Couldn't copy to clipboard" }); }
  };

  return (
    <div className="mx-auto max-w-5xl">
      <Link href="/dashboard/agents" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg"><ArrowLeft className="size-4" /> All agents</Link>

      {/* Header */}
      <header className="card relative isolate mt-5 overflow-hidden p-6 md:p-8">
        <div className="pointer-events-none absolute inset-0 -z-10 [mask-image:linear-gradient(180deg,black_30%,transparent)] md:[mask-image:linear-gradient(90deg,transparent_25%,black_70%)]" aria-hidden>
          <CinematicScene variant="streams" focus="right" intensity={agent.status === "active" ? 0.9 : 0.45} className="size-full" />
        </div>
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(90deg,var(--color-surface)_0%,color-mix(in_oklab,var(--color-surface)_75%,transparent)_45%,transparent_80%)]" aria-hidden />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="flex items-start gap-4">
            <span className="grid size-14 shrink-0 place-items-center rounded-2xl border border-lime/30 bg-lime/10 text-lime"><Bot className="size-7" aria-hidden /></span>
            <div className="min-w-0">
              <h1 className="font-display text-2xl font-medium tracking-tight md:text-3xl">{agent.name}</h1>
              <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-subtle">
                <span className="inline-flex items-center gap-2 text-fg"><StatusDot status={agent.status} /> {statusLabel[agent.status]}</span>
                <span>{agent.category}</span>
                <span>{agent.builtIn ? "Starter agent" : "Custom agent"}</span>
              </p>
              <p className="mt-3 max-w-xl text-muted">{agent.summary}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {agent.status === "active" ? (
              <Button variant="secondary" onClick={() => setStatus("paused")}><Pause className="size-4" /> Pause</Button>
            ) : (
              <Button onClick={() => setStatus("active")}><Play className="size-4" /> Activate</Button>
            )}
            <ButtonLink href={`/dashboard/assistant?agent=${agent.id}`} variant="secondary" aria-disabled={agent.status !== "active"}
              className={agent.status !== "active" ? "pointer-events-none opacity-50" : undefined}><MessagesSquare className="size-4" /> Chat</ButtonLink>
            <ButtonLink href={`/dashboard/agents/${agent.id}/edit`} variant="secondary"><Pencil className="size-4" /> Edit</ButtonLink>
            <Button variant="danger" onClick={() => setDeleting(true)} aria-label={`Delete ${agent.name}`}><Trash2 className="size-4" /></Button>
          </div>
        </div>
      </header>

      <Tabs<Tab> className="mt-6 w-fit max-w-full" value={tab} onChange={setTab}
        tabs={[{ value: "run", label: "Run" }, { value: "history", label: runs.length ? `History · ${runs.length}` : "History" }, { value: "config", label: "Configuration" }]} />

      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.22 }} className="mt-6">
          {tab === "run" && (
            <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
              <section aria-labelledby="run-h" className="card p-6">
                <h2 id="run-h" className="font-medium">{live === false ? "Simulate a run" : "Run this agent"}</h2>
                {live === false && <DemoNotice className="mt-4">Simulated execution. No AI model is connected, so the output comes from a template for this agent type and is recorded as <strong>Simulated</strong>.</DemoNotice>}
                {agent.status !== "active" && (
                  <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-warn/30 bg-warn/5 px-3.5 py-2.5 text-sm text-warn">
                    This agent is {agent.status === "draft" ? "a draft" : "paused"}. Activate it to run.
                    <Button size="sm" variant="ghost" onClick={() => setStatus("active")}><Play className="size-3.5" /> Activate</Button>
                  </div>
                )}
                <form onSubmit={run} noValidate className="mt-4 space-y-3">
                  <label htmlFor="run-input" className="sr-only">Task input</label>
                  <textarea id="run-input" rows={5} className="input" aria-invalid={!!inputErr} placeholder={`What should ${agent.name} work on?`} value={input}
                    disabled={agent.status !== "active" || running} onChange={(e) => { setInput(e.target.value); setInputErr(""); }} />
                  {inputErr && <p className="text-xs text-danger" role="alert">{inputErr}</p>}
                  {!input && agent.status === "active" && !running && (
                    <div className="flex flex-wrap gap-2">
                      {(examples[agent.category] ?? []).map((x) => (
                        <button key={x} type="button" onClick={() => setInput(x)} className="rounded-full border border-line px-3 py-1 text-xs text-muted hover:border-lime/40 hover:text-fg">{x}</button>
                      ))}
                    </div>
                  )}
                  <div className="flex items-center justify-end gap-2 pt-1">
                    {running ? (
                      <>
                        <span className="mr-auto text-sm text-muted" aria-live="polite">{live === false ? "Running simulation…" : "Running…"}</span>
                        <Button variant="secondary" onClick={() => abortRef.current?.abort()}><Square className="size-3.5" /> Cancel</Button>
                      </>
                    ) : (
                      <Button type="submit" disabled={agent.status !== "active"}><Play className="size-4" /> {live === false ? "Simulate run" : "Run agent"}</Button>
                    )}
                  </div>
                </form>
              </section>

              <section aria-labelledby="wf-h" className="card p-6">
                <div className="flex items-center justify-between">
                  <h2 id="wf-h" className="font-medium">Workflow</h2>
                  {running ? <Badge tone="lime" dot>In progress</Badge> : progress >= workflow.length ? <Badge tone="lime"><Check className="size-3" /> Done</Badge> : <Badge>Idle</Badge>}
                </div>
                <WorkflowPreview steps={workflow} activeIndex={running ? progress : -1} doneUpTo={running ? progress - 1 : progress >= workflow.length ? workflow.length : -1} />
                {!agent.workflow?.length && <p className="mt-4 text-xs text-subtle">Using the {agent.category} template. <Link href={`/dashboard/agents/${agent.id}/edit`} className="text-lime">Customise</Link></p>}
              </section>

              <AnimatePresence>
                {lastRun && !running && (
                  <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="card p-6 lg:col-span-2" aria-label="Latest result">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="mr-auto font-medium">Latest result</h2>
                      <Badge tone={runTone[lastRun.status]}>{lastRun.status}</Badge>
                      <Badge tone={lastRun.mode === "live" ? "lime" : "info"}>{lastRun.mode === "live" ? "Live" : "Simulated"}</Badge>
                      <Button size="sm" variant="ghost" onClick={() => copy(lastRun.output)}><Copy className="size-3.5" /> Copy</Button>
                    </div>
                    <RichText text={lastRun.output} className="mt-4 text-[0.94rem] leading-relaxed text-fg/90" />
                  </motion.section>
                )}
              </AnimatePresence>
            </div>
          )}

          {tab === "history" && (
            <section aria-label="Execution history">
              <div className="mb-5 flex flex-wrap items-center gap-3">
                <Tabs<RunFilter> value={filter} onChange={setFilter}
                  tabs={[{ value: "all", label: "All" }, { value: "completed", label: "Completed" }, { value: "failed", label: "Failed" }, { value: "cancelled", label: "Cancelled" }]} />
                {runs.length > 0 && <Button size="sm" variant="ghost" className="ml-auto" onClick={() => setClearing(true)}><Trash2 className="size-3.5" /> Clear history</Button>}
              </div>
              {filtered.length === 0 ? (
                <EmptyState icon={History} title={runs.length ? "No runs match this filter" : "No runs yet"}
                  text={runs.length ? "Try another filter." : "Each run is recorded here with its input, output, and whether it was live or simulated."}
                  action={!runs.length ? <Button variant="secondary" onClick={() => setTab("run")}><Play className="size-4" /> Start a run</Button> : undefined} />
              ) : (
                <ol className="relative">
                  {filtered.map((r, i) => {
                    const open = expanded === r.id;
                    return (
                      <li key={r.id} className="relative flex gap-4 pb-4">
                        {i < filtered.length - 1 && <span className="absolute left-[7px] top-5 h-full w-px bg-line" aria-hidden />}
                        <span className="relative z-10 mt-[1.15rem]"><StatusDot status={r.status} size="md" /></span>
                        <div className="card min-w-0 flex-1 overflow-hidden">
                          <button onClick={() => setExpanded(open ? null : r.id)} aria-expanded={open} className="flex w-full items-center gap-3 p-4 text-left">
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm">{r.input}</p>
                              <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-subtle">
                                <span className={cn("capitalize", r.status === "completed" ? "text-lime" : r.status === "failed" ? "text-danger" : "text-muted")}>{r.status}</span>
                                <span>·</span><span>{r.mode === "live" ? "Live" : "Simulated"}</span>
                                <span>·</span><span>{timeAgo(r.finishedAt)}</span>
                              </p>
                            </div>
                            <ChevronDown className={cn("size-4 shrink-0 text-subtle transition-transform", open && "rotate-180")} aria-hidden />
                          </button>
                          <AnimatePresence initial={false}>
                            {open && (
                              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                                <div className="space-y-4 border-t border-line p-4 text-sm">
                                  <div><p className="text-[0.7rem] uppercase tracking-[0.14em] text-subtle">Input</p><p className="mt-1.5 whitespace-pre-wrap text-muted">{r.input}</p></div>
                                  <div><p className="text-[0.7rem] uppercase tracking-[0.14em] text-subtle">Output</p><RichText text={r.output} className="mt-1.5 leading-relaxed" /></div>
                                  <div className="flex flex-wrap gap-2">
                                    <Button size="sm" variant="ghost" onClick={() => copy(r.output)}><Copy className="size-3.5" /> Copy output</Button>
                                    <Button size="sm" variant="ghost" disabled={agent.status !== "active"} onClick={() => { setInput(r.input); setTab("run"); }}><RotateCcw className="size-3.5" /> Run again</Button>
                                  </div>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}
            </section>
          )}

          {tab === "config" && (
            <div className="grid gap-6 md:grid-cols-2">
              <section className="card p-6">
                <h2 className="font-medium">Capabilities</h2>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {agent.capabilities.map((c) => <li key={c} className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1 text-sm text-muted"><Check className="size-3.5 text-lime" aria-hidden />{c}</li>)}
                </ul>
                <h2 className="mt-8 font-medium">Workflow</h2>
                <WorkflowPreview steps={workflow} />
              </section>
              <section className="card p-6">
                <div className="flex items-center justify-between">
                  <h2 className="font-medium">Instructions</h2>
                  <ButtonLink href={`/dashboard/agents/${agent.id}/edit`} variant="ghost" size="sm"><Settings2 className="size-3.5" /> Configure</ButtonLink>
                </div>
                <p className="mt-4 whitespace-pre-wrap rounded-xl border border-line bg-ink/60 p-4 font-mono text-[0.8rem] leading-relaxed text-muted">{agent.instructions}</p>
                <p className="mt-4 text-xs text-subtle">Created {timeAgo(agent.createdAt)}</p>
              </section>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      <Modal open={deleting} onClose={() => setDeleting(false)} title={`Delete ${agent.name}?`} description="The agent and its execution history will be removed from this browser.">
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setDeleting(false)}>Cancel</Button>
          <Button variant="danger" onClick={remove}>Delete agent</Button>
        </div>
      </Modal>
      <Modal open={clearing} onClose={() => setClearing(false)} title="Clear execution history?" description={`All runs for ${agent.name} will be removed from this browser.`}>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setClearing(false)}>Cancel</Button>
          <Button variant="danger" onClick={clearHistory}>Clear history</Button>
        </div>
      </Modal>
    </div>
  );
}
