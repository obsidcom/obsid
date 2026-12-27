"use client";
import { ArrowRight, Bot, Check } from "lucide-react";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Tabs } from "@/components/ui/tabs";
import { agentCategories, seedAgents, type Agent, type AgentStatus } from "@/lib/data/agents";

export const statusMeta: Record<AgentStatus, { label: string; tone: "lime" | "warn" | "neutral" }> = {
  active: { label: "Active", tone: "lime" },
  paused: { label: "Paused", tone: "warn" },
  draft: { label: "Draft", tone: "neutral" },
};

type Filter = "All" | Agent["category"];

export function AgentShowcase() {
  const [filter, setFilter] = useState<Filter>("All");
  const [selected, setSelected] = useState<Agent | null>(null);
  const list = useMemo(() => seedAgents.filter((a) => filter === "All" || a.category === filter), [filter]);

  return (
    <div>
      <Tabs<Filter>
        className="w-fit max-w-full"
        value={filter}
        onChange={setFilter}
        tabs={[{ value: "All", label: "All" }, ...agentCategories.map((c) => ({ value: c, label: c }))]}
      />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((a) => (
          <button key={a.id} onClick={() => setSelected(a)} className="card card-hover group flex h-full flex-col p-6 text-left">
            <div className="flex items-center justify-between">
              <div className="grid size-11 place-items-center rounded-xl border border-line bg-ink text-lime">
                <Bot className="size-5" aria-hidden />
              </div>
              <Badge tone={statusMeta[a.status].tone} dot={a.status === "active"}>{statusMeta[a.status].label}</Badge>
            </div>
            <h3 className="mt-5 text-lg font-semibold">{a.name}</h3>
            <p className="text-xs uppercase tracking-[0.14em] text-subtle">{a.category}</p>
            <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">{a.summary}</p>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm text-lime opacity-80 transition-opacity group-hover:opacity-100">
              View details <ArrowRight className="size-4" />
            </span>
          </button>
        ))}
      </div>

      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected?.name ?? ""} description={selected?.category}>
        {selected && (
          <div>
            <Badge tone={statusMeta[selected.status].tone}>{statusMeta[selected.status].label}</Badge>
            <p className="mt-4 text-sm leading-relaxed text-muted">{selected.summary}</p>
            <h3 className="mt-6 text-sm font-semibold">Capabilities</h3>
            <ul className="mt-3 space-y-2">
              {selected.capabilities.map((c) => (
                <li key={c} className="flex items-center gap-2 text-sm text-muted"><Check className="size-4 text-lime" aria-hidden />{c}</li>
              ))}
            </ul>
            <div className="mt-7 flex flex-wrap gap-3">
              <ButtonLink href={`/dashboard/agents/${selected.id}`}>Open in Agent Studio <ArrowRight className="size-4" /></ButtonLink>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
