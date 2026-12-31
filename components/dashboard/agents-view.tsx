"use client";
import { Bot, Pause, Play, Plus, Search, Users } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { PageTitle } from "@/components/dashboard/shell";
import { statusMeta } from "@/components/site/agent-showcase";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { StatusDot } from "@/components/ui/status-dot";
import { EmptyState } from "@/components/ui/empty-state";
import { Tabs } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/toast";
import { agentCategories, type AgentStatus } from "@/lib/data/agents";
import { useStore } from "@/lib/store";
import { uid } from "@/lib/utils";

type StatusFilter = "all" | AgentStatus;

export function AgentsView() {
  const { state, update, log } = useStore();
  const toast = useToast();
  const router = useRouter();
  const params = useSearchParams();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string>("all");
  const [status, setStatus] = useState<StatusFilter>("all");

  useEffect(() => {
    if (params.get("new") === "1") router.replace("/dashboard/agents/new");
  }, [params, router]);

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    return state.agents.filter((a) =>
      (cat === "all" || a.category === cat) &&
      (status === "all" || a.status === status) &&
      (!term || `${a.name} ${a.summary} ${a.capabilities.join(" ")}`.toLowerCase().includes(term)));
  }, [state.agents, q, cat, status]);

  const runsFor = (id: string) => state.runs.filter((r) => r.agentId === id).length;

  const toggle = (id: string) => {
    const a = state.agents.find((x) => x.id === id);
    if (!a) return;
    const next: AgentStatus = a.status === "active" ? "paused" : "active";
    update((s) => ({ ...s, agents: s.agents.map((x) => (x.id === id ? { ...x, status: next } : x)) }));
    log(`${a.name} ${next === "active" ? "activated" : "paused"}`);
    toast({ tone: next === "active" ? "success" : "info", title: `${a.name} ${next === "active" ? "activated" : "paused"}` });
  };

  return (
    <div className="mx-auto max-w-6xl">
      <PageTitle title="AI Agents" text="Browse, create, and manage agents. Each run is recorded in the agent's execution history."
        actions={<div className="flex flex-wrap gap-2"><ButtonLink href="/dashboard/agents/team" variant="secondary"><Users className="size-4" /> Agent team</ButtonLink><ButtonLink href="/dashboard/agents/new"><Plus className="size-4" /> New agent</ButtonLink></div>} />

      <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center">
        <label className="relative block lg:w-72">
          <span className="sr-only">Search agents</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-subtle" aria-hidden />
          <input className="input pl-10" placeholder="Search agents" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <label className="sr-only" htmlFor="cat-filter">Category</label>
        <select id="cat-filter" className="input lg:w-44" value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="all">All categories</option>
          {agentCategories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <Tabs<StatusFilter> className="w-fit max-w-full lg:ml-auto" value={status} onChange={setStatus}
          tabs={[{ value: "all", label: "All" }, { value: "active", label: "Active" }, { value: "paused", label: "Paused" }, { value: "draft", label: "Drafts" }]} />
      </div>

      {list.length === 0 ? (
        <EmptyState icon={Bot} title={state.agents.length ? "No agents match" : "No agents yet"} text={state.agents.length ? "Try a different search or filter." : "Create your first agent to get started."}
          action={<ButtonLink href="/dashboard/agents/new"><Plus className="size-4" /> New agent</ButtonLink>} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((a) => (
            <div key={a.id} className="card card-hover flex flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <span className="grid size-10 place-items-center rounded-xl border border-line bg-ink text-lime"><Bot className="size-5" aria-hidden /></span>
                <span className="inline-flex items-center gap-2 text-xs text-muted"><StatusDot status={a.status} />{statusMeta[a.status].label}</span>
              </div>
              <Link href={`/dashboard/agents/${a.id}`} className="mt-4 text-lg font-semibold hover:text-lime">{a.name}</Link>
              <p className="text-xs uppercase tracking-[0.14em] text-subtle">{a.category}{a.builtIn ? " · Starter" : " · Custom"}</p>
              <p className="mt-3 line-clamp-3 flex-1 text-sm text-muted">{a.summary}</p>
              <div className="mt-5 flex items-center gap-2 border-t border-line pt-4">
                <span className="text-xs text-subtle">{runsFor(a.id) === 0 ? "No runs yet" : `${runsFor(a.id)} ${runsFor(a.id) === 1 ? "run" : "runs"}`}</span>
                <div className="ml-auto flex gap-1.5">
                  <Button size="sm" variant="ghost" onClick={() => toggle(a.id)} aria-label={a.status === "active" ? `Pause ${a.name}` : `Activate ${a.name}`}>
                    {a.status === "active" ? <><Pause className="size-3.5" /> Pause</> : <><Play className="size-3.5" /> Activate</>}
                  </Button>
                  <Link href={`/dashboard/agents/${a.id}`} className="inline-flex h-8 items-center rounded-full border border-line-strong px-3 text-sm hover:border-lime/50">Open</Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}
