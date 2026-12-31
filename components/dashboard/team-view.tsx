"use client";
import { ArrowDown, ArrowLeft, Bot, CheckCircle2, FilePlus2, ListPlus, ListTodo, Play, Square, Users } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PageTitle } from "@/components/dashboard/shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RichText } from "@/components/ui/rich-text";
import { ShareButton } from "@/components/ui/share-button";
import { useToast } from "@/components/ui/toast";
import { aiClient, type AiMode } from "@/lib/client/ai";
import { addDoc, addTasks, extractActions } from "@/lib/client/ecosystem";
import { isAbort } from "@/lib/client/http";
import { createTypewriter } from "@/lib/client/typewriter";
import type { Agent, AgentRun } from "@/lib/data/agents";
import { useStore } from "@/lib/store";
import { uid } from "@/lib/utils";

type StepState = "waiting" | "working" | "done" | "failed" | "cancelled";
interface Step { agentId: string; state: StepState; text: string; mode?: AiMode }

const DEFAULT_TEAM = ["lumen", "relay", "atlas"];
const MAX_HANDOFF = 6000;

/** The request for one step: the team task plus the previous agent's result to build on. */
function stepTask(task: string, k: number, n: number, agent: Agent, prev?: { name: string; text: string }) {
  if (!prev) return n > 1 ? `${task}\n\n(You are step 1 of ${n} in an OBSID agent team; the next agents will build on your result.)` : task;
  const handoff = prev.text.length > MAX_HANDOFF ? `${prev.text.slice(0, MAX_HANDOFF)}\n…` : prev.text;
  return [
    `Team task: ${task}`,
    "",
    `You are step ${k} of ${n} in an OBSID agent team. The previous step was done by ${prev.name}. Their result:`,
    '"""', handoff, '"""',
    "",
    `Do your part as ${agent.name}: build on that work with your own skills. Don't repeat it; refine it, extend it, or turn it into the next deliverable.`,
  ].join("\n");
}

/** Agent teams: up to three agents work on one job in order, each handing its result to the next. */
export function TeamView() {
  const { state, ready, update, log } = useStore();
  const toast = useToast();
  const active = state.agents.filter((a) => a.status === "active");
  const [ids, setIds] = useState<string[]>([]);
  const [task, setTask] = useState("");
  const [taskId, setTaskId] = useState("");
  const [steps, setSteps] = useState<Step[]>([]);
  const [running, setRunning] = useState(false);
  const [err, setErr] = useState("");
  const ctrl = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!ready || ids.length) return;
    const pick = DEFAULT_TEAM.filter((id) => active.some((a) => a.id === id));
    const fill = [...pick, ...active.map((a) => a.id).filter((id) => !pick.includes(id))].slice(0, 3);
    setIds(fill.length >= 2 ? fill : fill.concat(""));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);
  useEffect(() => () => ctrl.current?.abort(), []);

  const team = ids.filter(Boolean).map((id) => state.agents.find((a) => a.id === id)).filter((a): a is Agent => !!a && a.status === "active");
  const openTasks = state.tasks.filter((t) => !t.done);
  const done = !running && steps.length > 0 && steps.every((s) => s.state === "done");
  const final = done ? steps[steps.length - 1] : null;
  const finalAgent = final ? state.agents.find((a) => a.id === final.agentId) : null;
  const actions = final ? extractActions(final.text) : [];

  const setStep = (i: number, patch: Partial<Step>) => setSteps((all) => all.map((s, k) => (k === i ? { ...s, ...patch } : s)));
  const setId = (i: number, id: string) => setIds((all) => { const next = [...all]; next[i] = id; return next; });

  const run = async (e: React.FormEvent) => {
    e.preventDefault();
    if (running) return;
    const job = task.trim();
    if (job.length < 3) return setErr("Describe the job for the team.");
    if (team.length < 2) return setErr("Pick at least two active agents.");
    setErr("");
    const c = new AbortController(); ctrl.current = c;
    setRunning(true);
    setSteps(team.map((a) => ({ agentId: a.id, state: "waiting", text: "" })));
    const linked = taskId || undefined;
    let prev: { name: string; text: string } | undefined;
    const runs: AgentRun[] = [];
    try {
      for (let i = 0; i < team.length; i++) {
        const agent = team[i], startedAt = new Date().toISOString();
        setStep(i, { state: "working" });
        const tw = createTypewriter((t) => setStep(i, { text: t }));
        try {
          const res = await aiClient.runAgentStream(
            { name: agent.name, category: agent.category, instructions: agent.instructions, capabilities: agent.capabilities, workflow: agent.workflow },
            stepTask(job, i + 1, team.length, agent, prev),
            { signal: c.signal, watchlist: state.watchlist, onMeta: (m) => setStep(i, { mode: m.mode }), onDelta: (t) => tw.push(t) },
          );
          tw.push(res.text); await tw.finish();
          setStep(i, { state: "done", text: res.text, mode: res.mode });
          runs.push({ id: uid("run"), agentId: agent.id, input: i === 0 ? job : `Team step ${i + 1}: ${job}`, output: res.text, mode: res.mode, status: "completed", startedAt, finishedAt: new Date().toISOString(), taskId: linked, usedMarketData: res.usedMarketData });
          prev = { name: agent.name, text: res.text };
        } catch (e2) {
          tw.stop();
          const cancelled = isAbort(e2) || c.signal.aborted;
          setStep(i, { state: cancelled ? "cancelled" : "failed", text: tw.text ? `${tw.text}\n\n*${cancelled ? "Stopped." : (e2 as Error).message}*` : `*${cancelled ? "Stopped." : (e2 as Error).message}*` });
          if (!cancelled) toast({ tone: "error", title: `${agent.name} couldn't finish`, text: (e2 as Error).message });
          break;
        }
      }
    } finally {
      if (runs.length) update((s) => ({ ...s, runs: [...runs.reverse(), ...s.runs].slice(0, 200) }));
      if (runs.length === team.length) { log(`Agent team finished: ${team.map((a) => a.name).join(" → ")}`); toast({ title: "Team finished", text: `${team.length} agents worked on it in order.` }); }
      setRunning(false); ctrl.current = null;
    }
  };

  const fullText = () => steps.map((s) => `## ${state.agents.find((a) => a.id === s.agentId)?.name ?? "Agent"}\n\n${s.text}`).join("\n\n");
  const title = `Team: ${task.trim().slice(0, 70)}`;
  const save = () => {
    update((s) => addDoc(s, title, fullText(), `Saved from an agent team (${team.map((a) => a.name).join(" → ")})`).state);
    log(`Saved an agent team result to Workspace`);
    toast({ title: "Saved to Workspace", text: "Find it under Workspace → Documents." });
  };
  const createTasks = () => {
    const src = `From agent team (${finalAgent?.name ?? "final step"})`;
    const added = addTasks(state, actions, src).added;
    update((s) => addTasks(s, actions, src).state);
    toast({ title: added ? `${added} task${added === 1 ? "" : "s"} added` : "Tasks already exist", text: added ? "Open Workspace → Tasks to manage them." : "Those items are already open tasks." });
  };

  return (
    <div className="mx-auto max-w-5xl">
      <Link href="/dashboard/agents" className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg"><ArrowLeft className="size-4" /> All agents</Link>
      <PageTitle title="Agent teams" text="Put up to three agents on one job. Each one builds on the work of the agent before it." />

      <form onSubmit={run} noValidate className="card p-6">
        <h2 className="flex items-center gap-2 font-semibold"><Users className="size-4 text-lime" aria-hidden />Build the team</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i}>
              <label htmlFor={`team-${i}`} className="text-[0.7rem] uppercase tracking-[0.18em] text-subtle">Step {i + 1}{i === 2 ? " (optional)" : ""}</label>
              <select id={`team-${i}`} className="input mt-2" value={ids[i] ?? ""} disabled={running} onChange={(e) => setId(i, e.target.value)}>
                {i === 2 && <option value="">No third agent</option>}
                {i < 2 && !ids[i] && <option value="">Choose an agent</option>}
                {active.map((a) => <option key={a.id} value={a.id}>{a.name} · {a.category}</option>)}
              </select>
            </div>
          ))}
        </div>
        {active.length < 2 && <p className="mt-3 text-sm text-warn">A team needs at least two active agents. Activate or create one in AI Agents.</p>}

        {openTasks.length > 0 && (
          <div className="mt-5 flex items-center gap-2">
            <ListTodo className="size-4 shrink-0 text-lime" aria-hidden />
            <label htmlFor="team-task" className="sr-only">Work on a Workspace task</label>
            <select id="team-task" className="input h-9 !py-0 text-sm" value={taskId} disabled={running}
              onChange={(e) => { const t = state.tasks.find((x) => x.id === e.target.value); setTaskId(e.target.value); if (t) setTask(t.title); setErr(""); }}>
              <option value="">Work on a Workspace task (optional)</option>
              {openTasks.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
            </select>
          </div>
        )}
        <label htmlFor="team-job" className="sr-only">The job for the team</label>
        <textarea id="team-job" rows={3} className="input mt-3" placeholder="What should the team work on? e.g. Research, plan, and write the announcement for our new feature." value={task} disabled={running}
          aria-invalid={!!err} onChange={(e) => { setTask(e.target.value); setErr(""); }} />
        {err && <p role="alert" className="mt-2 text-xs text-danger">{err}</p>}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted">{team.length >= 2 ? team.map((a) => a.name).join(" → ") : "Pick at least two agents."}</p>
          {running ? (
            <Button type="button" variant="secondary" onClick={() => ctrl.current?.abort()}><Square className="size-3.5" /> Stop</Button>
          ) : (
            <Button type="submit" disabled={team.length < 2}><Play className="size-4" /> Run team</Button>
          )}
        </div>
      </form>

      {steps.length > 0 && (
        <ol className="mt-6 space-y-3" aria-label="Team progress">
          {steps.map((s, i) => {
            const a = state.agents.find((x) => x.id === s.agentId);
            const label = { waiting: "Waiting", working: "Working", done: "Done", failed: "Failed", cancelled: "Stopped" }[s.state];
            return (
              <li key={i}>
                {i > 0 && <div className="flex justify-center py-1 text-subtle" aria-hidden><ArrowDown className="size-4" /></div>}
                <section className={`card p-5 sm:p-6 ${s.state === "waiting" ? "opacity-60" : ""}`} aria-live="polite" aria-busy={s.state === "working"}>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="grid size-8 place-items-center rounded-lg border border-line text-lime"><Bot className="size-4" aria-hidden /></span>
                    <h3 className="font-medium">Step {i + 1} · {a?.name ?? "Agent"}</h3>
                    <span className="text-xs text-subtle">{a?.category}</span>
                    <span className="ml-auto flex items-center gap-2">
                      {s.mode && <Badge tone={s.mode === "live" ? "lime" : "info"}>{s.mode === "live" ? "Live AI" : "Simulated"}</Badge>}
                      <Badge tone={s.state === "done" ? "lime" : s.state === "failed" ? "danger" : "neutral"} dot={s.state === "working"}>{s.state === "done" && <CheckCircle2 className="size-3" aria-hidden />}{label}</Badge>
                    </span>
                  </div>
                  {s.text ? <RichText text={s.state === "working" ? `${s.text}▍` : s.text} className="mt-4 text-[0.94rem] leading-relaxed text-fg/90" />
                    : s.state === "working" ? <p className="mt-4 text-sm text-subtle">{a?.name} is reading {i === 0 ? "the job" : "the previous result"}…</p> : null}
                </section>
              </li>
            );
          })}
        </ol>
      )}

      {done && (
        <div className="card mt-4 flex flex-wrap items-center gap-2 p-4">
          <p className="mr-auto text-sm text-muted">The team finished. Every step is saved in each agent&apos;s history.</p>
          <Button size="sm" variant="ghost" onClick={save}><FilePlus2 className="size-3.5" /> Save to Workspace</Button>
          {actions.length > 0 && <Button size="sm" variant="ghost" onClick={createTasks}><ListPlus className="size-3.5" /> Create {actions.length} task{actions.length === 1 ? "" : "s"}</Button>}
          <ShareButton item={{ title, text: fullText(), source: `Agent team: ${steps.map((s) => state.agents.find((a) => a.id === s.agentId)?.name).join(" → ")}`, mode: steps.every((s) => s.mode === "live") ? "live" : "simulated" }} />
        </div>
      )}
    </div>
  );
}
