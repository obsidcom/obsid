"use client";
import { Bot } from "lucide-react";
import Link from "next/link";
import { AgentBuilder } from "@/components/dashboard/agent-builder";
import { EmptyState } from "@/components/ui/empty-state";
import { useStore } from "@/lib/store";

export function AgentEditView({ id }: { id: string }) {
  const { state, ready } = useStore();
  if (!ready) return <div className="mx-auto max-w-6xl"><div className="card h-64 animate-pulse" /></div>;
  const agent = state.agents.find((a) => a.id === id);
  if (!agent) return <div className="mx-auto max-w-6xl"><EmptyState icon={Bot} title="Agent not found" text="It may have been deleted." action={<Link href="/dashboard/agents" className="text-sm text-lime">Back to agents</Link>} /></div>;
  return <AgentBuilder key={agent.id} agent={agent} />;
}
