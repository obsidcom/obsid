"use client";
import { ArrowRight, Bot, BriefcaseBusiness, Database, FilePlus2, KeyRound, ListPlus, MessagesSquare, Plug, Sparkles, Wallet } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AskWorkCard } from "@/components/dashboard/coming-soon";
import { DailyBrief } from "@/components/dashboard/daily-brief";
import { PageTitle } from "@/components/dashboard/shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { useStore } from "@/lib/store";
import { useSystemStatus } from "@/lib/use-ai-status";
import { timeAgo, uid } from "@/lib/utils";

const areas = [
  { href: "/dashboard/assistant", icon: MessagesSquare, title: "AI Assistant", text: "Ask, draft, and think through ideas." },
  { href: "/dashboard/agents", icon: Bot, title: "AI Agents", text: "Run focused agents and review their history." },
  { href: "/dashboard/workspace", icon: BriefcaseBusiness, title: "Workspace", text: "Tasks, projects, workflows, and documents." },
  { href: "/dashboard/finance", icon: Wallet, title: "Finance Intelligence", text: "Allocation overview and educational insights." },
];

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

export function OverviewView() {
  const { state, ready, update, log } = useStore();
  const { status, error: statusError } = useSystemStatus();
  const toast = useToast();
  const router = useRouter();
  const [taskOpen, setTaskOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [err, setErr] = useState("");

  const openTasks = state.tasks.filter((t) => !t.done).length;
  const activeAgents = state.agents.filter((a) => a.status === "active").length;

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 2) return setErr("Give the task a short title.");
    update((s) => ({ ...s, tasks: [{ id: uid("tsk"), title: title.trim(), done: false, priority: "normal", createdAt: new Date().toISOString() }, ...s.tasks] }));
    log(`Task added: ${title.trim()}`);
    toast({ title: "Task added", text: "Find it in Workspace → Tasks." });
    setTitle(""); setErr(""); setTaskOpen(false);
  };

  const services = [
    { icon: Sparkles, name: "AI", status: status ? (status.ai.live ? status.ai.label : "Simulated") : statusError ? "Unavailable" : "Checking…", tone: status?.ai.live ? "lime" : statusError ? "danger" : "info" },
    { icon: KeyRound, name: "Authentication", status: status ? (status.auth.live ? status.auth.label : "Demo profile") : statusError ? "Unavailable" : "Checking…", tone: status?.auth.live ? "lime" : statusError ? "danger" : "info" },
    { icon: Database, name: "Data storage", status: status ? (status.data.live ? status.data.label : "This browser only") : statusError ? "Unavailable" : "Checking…", tone: status?.data.live ? "lime" : statusError ? "danger" : "info" },
    { icon: Plug, name: "Market data", status: status ? (status.market.live ? status.market.label : "Not connected") : statusError ? "Unavailable" : "Checking…", tone: status?.market.live ? "lime" : statusError ? "danger" : "info" },
  ] as const;

  return (
    <div className="mx-auto max-w-6xl">
      <PageTitle
        title={ready ? `${greeting()}, ${state.user?.name.split(" ")[0] ?? "guest"}.` : "Welcome."}
        text={`You have ${openTasks === 0 ? "no" : openTasks} open ${openTasks === 1 ? "task" : "tasks"} and ${activeAgents} active ${activeAgents === 1 ? "agent" : "agents"}.`}
        actions={undefined}
      />

      <section aria-labelledby="qa" className="mb-10">
        <h2 id="qa" className="sr-only">Quick actions</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <QuickAction icon={MessagesSquare} label="New conversation" onClick={() => router.push("/dashboard/assistant?new=1")} />
          <QuickAction icon={Bot} label="Create agent" onClick={() => router.push("/dashboard/agents/new")} />
          <QuickAction icon={ListPlus} label="Add task" onClick={() => setTaskOpen(true)} />
          <QuickAction icon={FilePlus2} label="Write document" onClick={() => router.push("/dashboard/workspace?tab=documents&new=1")} />
        </div>
      </section>

      <DailyBrief />
      <AskWorkCard />

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section aria-labelledby="eco" className="card p-6">
          <h2 id="eco" className="font-semibold">Your ecosystem</h2>
          <p className="mt-1 text-sm text-muted">Everything in OBSID shares the same intelligence layer.</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {areas.map((a) => (
              <Link key={a.href} href={a.href} className="group rounded-xl border border-line bg-ink/40 p-4 transition-colors hover:border-lime/40">
                <a.icon className="size-5 text-lime" aria-hidden />
                <p className="mt-3 font-medium">{a.title}</p>
                <p className="mt-1 text-sm text-muted">{a.text}</p>
                <ArrowRight className="mt-3 size-4 text-subtle transition-transform group-hover:translate-x-1 group-hover:text-lime" aria-hidden />
              </Link>
            ))}
          </div>
        </section>

        <div className="space-y-6">
          <section aria-labelledby="svc" className="card p-6">
            <h2 id="svc" className="font-semibold">Connected services</h2>
            <ul className="mt-4 divide-y divide-line">
              {services.map((s) => (
                <li key={s.name} className="flex items-center gap-3 py-3">
                  <s.icon className="size-4 text-muted" aria-hidden />
                  <span className="text-sm">{s.name}</span>
                  <Badge tone={s.tone} className="ml-auto">{s.status}</Badge>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="act" className="card p-6">
            <h2 id="act" className="font-semibold">Recent activity</h2>
            {state.activity.length === 0 ? (
              <p className="mt-4 text-sm text-muted">No activity yet.</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {state.activity.slice(0, 6).map((a) => (
                  <li key={a.id} className="flex items-start gap-3 text-sm">
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-lime" aria-hidden />
                    <span className="flex-1 text-muted">{a.text}</span>
                    <span className="shrink-0 text-xs text-subtle">{ready ? timeAgo(a.at) : ""}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      <Modal open={taskOpen} onClose={() => setTaskOpen(false)} title="Add a task" description="Tasks appear in your Workspace.">
        <form onSubmit={addTask} noValidate className="space-y-4">
          <Field label="Title" htmlFor="qtask" error={err}>
            <input id="qtask" className="input" value={title} onChange={(e) => { setTitle(e.target.value); setErr(""); }} aria-invalid={!!err} placeholder="e.g. Draft project brief" />
          </Field>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setTaskOpen(false)}>Cancel</Button>
            <Button type="submit">Add task</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

function QuickAction({ icon: Icon, label, onClick }: { icon: typeof Bot; label: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="card card-hover flex items-center gap-3 p-4 text-left">
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-lime/10 text-lime"><Icon className="size-4" aria-hidden /></span>
      <span className="text-sm font-medium">{label}</span>
    </button>
  );
}
