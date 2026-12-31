"use client";
import { Activity, FilePlus2, ListPlus, RotateCcw, Sparkles, Square } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RichText } from "@/components/ui/rich-text";
import { useToast } from "@/components/ui/toast";
import { aiClient, type AiMode, type AgentSpec } from "@/lib/client/ai";
import { addDoc, addTasks, extractActions } from "@/lib/client/ecosystem";
import { createTypewriter } from "@/lib/client/typewriter";
import { useStore, type State } from "@/lib/store";
import { timeAgo } from "@/lib/utils";

const BRIEF_AGENT: AgentSpec = {
  name: "Daily Brief",
  category: "Assistant",
  instructions: [
    "You write the user's daily brief from the data in their message and the market data block, and nothing else.",
    "Use these sections in Markdown: '### Focus today' (up to three open tasks to do first, high priority first, one short line each on why or how),",
    "'### Markets' (one line per watchlist symbol in the form '**SYMBOL** price (day change %)', using the numbers exactly as given in the market data and no dates, ranges, or sources on those lines; then one neutral sentence on the overall picture; no predictions, no advice),",
    "'### Agent work' (what recent agent runs did, one line each).",
    "Start directly with the first section, without an introduction.",
    "Mention a task's priority only when the task line says '(high priority)'; never assign or guess priorities.",
    "Do not write dates, times, or timestamps anywhere in the brief.",
    "If a section has no data, say so in one short line. Never invent tasks, prices, news, or numbers. Keep the whole brief under 180 words.",
  ].join(" "),
  capabilities: ["Summarise", "Prioritise", "Explain market moves"],
};

const STORE_KEY = "obsid:brief";
interface Brief { text: string; mode: AiMode; usedMarketData: boolean; at: string }

function read(): Brief | null { try { const v = localStorage.getItem(STORE_KEY); return v ? (JSON.parse(v) as Brief) : null; } catch { return null; } }
function write(b: Brief) { try { localStorage.setItem(STORE_KEY, JSON.stringify(b)); } catch { /* storage unavailable: the brief still shows */ } }

/** The request built only from the visitor's own workspace data. */
function briefRequest(s: State) {
  const open = s.tasks.filter((t) => !t.done);
  const rank = { high: 0, normal: 1, low: 2 } as const;
  const tasks = [...open].sort((a, b) => rank[a.priority] - rank[b.priority]).slice(0, 12)
    .map((t) => `- ${t.title}${t.priority === "high" ? " (high priority)" : ""}`);
  const names = new Map(s.agents.map((a) => [a.id, a.name]));
  const runs = s.runs.slice(0, 4).map((r) => `- ${names.get(r.agentId) ?? "Agent"}: "${r.input.slice(0, 120)}" (${r.status}, ${timeAgo(r.finishedAt)})`);
  const watch = s.watchlist.slice(0, 5);
  const today = new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
  return [
    `Today is ${today}. Write my daily brief.`,
    "",
    `Open tasks (${open.length}):`, ...(tasks.length ? tasks : ["- none"]),
    "",
    `Watchlist: ${watch.length ? watch.join(", ") : "empty"}`,
    "",
    "Recent agent runs:", ...(runs.length ? runs : ["- none"]),
  ].join("\n");
}

type Phase = "idle" | "running" | "done" | "error";

/** One click: a short, live-written brief of open tasks, watchlist moves, and recent agent work. */
export function DailyBrief() {
  const { state, ready, update, log } = useStore();
  const toast = useToast();
  const [brief, setBrief] = useState<Brief | null>(null);
  const [text, setText] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [mode, setMode] = useState<AiMode | null>(null);
  const [error, setError] = useState("");
  const ctrl = useRef<AbortController | null>(null);

  useEffect(() => { const b = read(); if (b) { setBrief(b); setText(b.text); setMode(b.mode); setPhase("done"); } }, []);
  useEffect(() => () => ctrl.current?.abort(), []);

  const run = async () => {
    if (phase === "running") return;
    const c = new AbortController(); ctrl.current = c;
    const tw = createTypewriter(setText);
    let usedMarketData = false;
    setText(""); setError(""); setMode(null); setPhase("running");
    try {
      const res = await aiClient.runAgentStream(BRIEF_AGENT, briefRequest(state), {
        signal: c.signal, watchlist: state.watchlist,
        onMeta: (m) => { setMode(m.mode); usedMarketData = m.usedMarketData; },
        onDelta: (t) => tw.push(t),
      });
      tw.push(res.text);
      await tw.finish();
      const b: Brief = { text: res.text, mode: res.mode, usedMarketData: Boolean(res.usedMarketData ?? usedMarketData), at: new Date().toISOString() };
      setBrief(b); setMode(b.mode); write(b); setPhase("done");
      log("Wrote a daily brief");
    } catch (e) {
      tw.stop();
      if (c.signal.aborted) { setText(tw.text); setPhase(tw.text ? "done" : brief ? "done" : "idle"); if (!tw.text && brief) setText(brief.text); return; }
      setText(tw.text);
      setError((e as Error).message || "The brief couldn't be written. Try again in a moment.");
      setPhase("error");
    }
  };

  const save = () => {
    if (!brief) return;
    const title = `Daily brief · ${new Date(brief.at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}`;
    update((s) => addDoc(s, title, brief.text, "Saved from Daily Brief").state);
    log(`Saved ${title} to Workspace`);
    toast({ title: "Saved to Workspace", text: "Find it under Workspace → Documents." });
  };

  const actions = brief ? extractActions(brief.text) : [];
  const createTasks = () => {
    if (!actions.length) return;
    // count against the current state now: a setState updater runs later, after the toast
    const added = addTasks(state, actions, "From Daily Brief").added;
    update((s) => addTasks(s, actions, "From Daily Brief").state);
    log("Created tasks from the daily brief");
    toast({ title: added ? `${added} task${added === 1 ? "" : "s"} added` : "Tasks already exist", text: added ? "Open Workspace → Tasks to manage them." : "Those items are already open tasks." });
  };

  const running = phase === "running";
  const shownMode = mode ?? brief?.mode ?? null;

  return (
    <section aria-labelledby="brief-h" className="card relative mb-10 overflow-hidden p-6 sm:p-7">
      <div className="pointer-events-none absolute -right-28 -top-28 size-80 rounded-full bg-[radial-gradient(closest-side,rgba(245,245,245,0.08),transparent)]" aria-hidden />
      <div className="relative flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-xl">
          <h2 id="brief-h" className="flex items-center gap-2 font-semibold"><Sparkles className="size-4 text-lime" aria-hidden />Daily brief</h2>
          <p className="mt-1 text-sm text-muted">Your open tasks, watchlist, and recent agent work in one short brief, written live from your own data.</p>
        </div>
        <div className="flex items-center gap-2">
          {running ? (
            <Button size="sm" variant="secondary" onClick={() => ctrl.current?.abort()}><Square className="size-3.5" /> Stop</Button>
          ) : (
            <Button size="sm" onClick={() => void run()} disabled={!ready}>
              {brief ? <><RotateCcw className="size-3.5" /> Refresh brief</> : <><Sparkles className="size-3.5" /> Write my brief</>}
            </Button>
          )}
        </div>
      </div>

      {(text || running || error) && (
        <div className="relative mt-5 rounded-xl border border-line bg-ink/60 p-5" aria-live="polite" aria-busy={running}>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            {shownMode && <Badge tone={shownMode === "live" ? "lime" : "info"}>{shownMode === "live" ? "Live AI" : "Simulated (no AI provider connected)"}</Badge>}
            {!running && brief?.usedMarketData && <Badge tone="lime"><Activity className="size-3" aria-hidden /> Finnhub market data</Badge>}
            {!running && brief && <span className="text-xs text-subtle">Written {timeAgo(brief.at)}</span>}
          </div>
          {text ? <RichText text={running ? `${text}▍` : text} className="text-[0.95rem] leading-relaxed text-fg/90" /> : running ? <p className="text-sm text-subtle">Reading your workspace…</p> : null}
          {error && <p role="alert" className="mt-3 text-sm text-danger">{error}</p>}
          {phase === "done" && brief && (
            <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
              <Button size="sm" variant="ghost" onClick={save}><FilePlus2 className="size-3.5" /> Save to Workspace</Button>
              {actions.length > 0 && <Button size="sm" variant="ghost" onClick={createTasks}><ListPlus className="size-3.5" /> Create {actions.length} task{actions.length === 1 ? "" : "s"}</Button>}
            </div>
          )}
        </div>
      )}
      <p className="relative mt-4 text-xs text-subtle">Uses only what&apos;s in your workspace and live quotes for your watchlist. Information only, not financial advice.</p>
    </section>
  );
}
