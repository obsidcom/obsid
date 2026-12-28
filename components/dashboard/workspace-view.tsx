"use client";
import { Bot, CheckCircle2, Circle, FileText, FolderKanban, ListTodo, LoaderCircle, MessagesSquare, Plus, Search, Sparkles, Trash2, Workflow as WorkflowIcon } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { PageTitle } from "@/components/dashboard/shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Field } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { RichText } from "@/components/ui/rich-text";
import { Switch } from "@/components/ui/switch";
import { Tabs } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/toast";
import { aiClient } from "@/lib/client/ai";
import { taskPrompt } from "@/lib/client/ecosystem";
import { useStore, type Doc, type Task } from "@/lib/store";
import { cn, timeAgo, uid } from "@/lib/utils";

type Tab = "tasks" | "projects" | "workflows" | "documents";
const tabs: { value: Tab; label: string }[] = [
  { value: "tasks", label: "Tasks" }, { value: "projects", label: "Projects" }, { value: "workflows", label: "Workflows" }, { value: "documents", label: "Documents" },
];

export function WorkspaceView() {
  const params = useSearchParams();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("tasks");
  const [projectFilter, setProjectFilter] = useState("all");
  const [newDoc, setNewDoc] = useState(false);

  useEffect(() => {
    const t = params.get("tab") as Tab | null;
    if (t && tabs.some((x) => x.value === t)) setTab(t);
    if (params.get("new") === "1") setNewDoc(true);
    if (t || params.get("new")) router.replace("/dashboard/workspace");
  }, [params, router]);

  return (
    <div className="mx-auto max-w-6xl">
      <PageTitle title="AI Workspace" text="Tasks, saved projects, workflows, and documents, all in one place." />
      <Tabs<Tab> className="mb-8 w-fit max-w-full" value={tab} onChange={setTab} tabs={tabs} />
      {tab === "tasks" && <TasksPanel projectFilter={projectFilter} setProjectFilter={setProjectFilter} />}
      {tab === "projects" && <ProjectsPanel onOpen={(id) => { setProjectFilter(id); setTab("tasks"); }} />}
      {tab === "workflows" && <WorkflowsPanel />}
      {tab === "documents" && <DocumentsPanel startNew={newDoc} onStarted={() => setNewDoc(false)} />}
    </div>
  );
}

/* ---------------- Tasks ---------------- */
function TasksPanel({ projectFilter, setProjectFilter }: { projectFilter: string; setProjectFilter: (v: string) => void }) {
  const { state, update, log } = useStore();
  const toast = useToast();
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<Task["priority"]>("normal");
  const [project, setProject] = useState("");
  const [err, setErr] = useState("");
  const [show, setShow] = useState<"open" | "done" | "all">("open");
  const [q, setQ] = useState("");
  const [workOn, setWorkOn] = useState<Task | null>(null);
  const activeAgents = state.agents.filter((a) => a.status === "active");
  const latestRun = (taskId: string) => state.runs.find((r) => r.taskId === taskId && r.status === "completed");

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    const order = { high: 0, normal: 1, low: 2 };
    return state.tasks
      .filter((t) => (show === "all" || (show === "done" ? t.done : !t.done)) && (projectFilter === "all" || t.projectId === projectFilter) && (!term || t.title.toLowerCase().includes(term)))
      .sort((a, b) => Number(a.done) - Number(b.done) || order[a.priority] - order[b.priority]);
  }, [state.tasks, show, projectFilter, q]);

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    const t = title.trim();
    if (t.length < 2) return setErr("Task title must be at least 2 characters.");
    if (t.length > 140) return setErr("Keep task titles under 140 characters.");
    update((s) => ({ ...s, tasks: [{ id: uid("tsk"), title: t, done: false, priority, projectId: project || undefined, createdAt: new Date().toISOString() }, ...s.tasks] }));
    log(`Task added: ${t}`);
    setTitle(""); setErr("");
  };

  const toggle = (id: string) => update((s) => ({ ...s, tasks: s.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)) }));
  const [editing, setEditing] = useState<{ id: string; title: string } | null>(null);
  const saveEdit = () => {
    if (!editing) return;
    const t = editing.title.trim();
    if (t.length < 2) { toast({ tone: "error", title: "Task title must be at least 2 characters." }); return; }
    update((s) => ({ ...s, tasks: s.tasks.map((x) => (x.id === editing.id ? { ...x, title: t.slice(0, 140) } : x)) }));
    setEditing(null);
  };
  const changePriority = (id: string, priority: Task["priority"]) => update((s) => ({ ...s, tasks: s.tasks.map((x) => (x.id === id ? { ...x, priority } : x)) }));
  const remove = (task: Task) => {
    update((s) => ({ ...s, tasks: s.tasks.filter((t) => t.id !== task.id) }));
    toast({ tone: "info", title: "Task deleted", text: task.title });
  };
  const projectName = (id?: string) => state.projects.find((p) => p.id === id)?.name;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="min-w-0">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row">
          <label className="relative block flex-1">
            <span className="sr-only">Search tasks</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-subtle" aria-hidden />
            <input className="input pl-10" placeholder="Search tasks" value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
          <label className="sr-only" htmlFor="pf">Project filter</label>
          <select id="pf" className="input sm:w-48" value={projectFilter} onChange={(e) => setProjectFilter(e.target.value)}>
            <option value="all">All projects</option>
            {state.projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <Tabs<"open" | "done" | "all"> value={show} onChange={setShow} tabs={[{ value: "open", label: "Open" }, { value: "done", label: "Done" }, { value: "all", label: "All" }]} />
        </div>
        {list.length === 0 ? (
          <EmptyState icon={ListTodo} title={show === "done" ? "Nothing completed yet" : "No tasks here"} text="Add a task with the form, or change the filters." />
        ) : (
          <ul className="card divide-y divide-line">
            {list.map((t) => (
              <li key={t.id} className="flex items-center gap-3 px-4 py-3">
                <button onClick={() => toggle(t.id)} aria-label={t.done ? `Mark "${t.title}" as open` : `Mark "${t.title}" as done`} className="text-muted hover:text-lime">
                  {t.done ? <CheckCircle2 className="size-5 text-lime" /> : <Circle className="size-5" />}
                </button>
                <div className="min-w-0 flex-1">
                  {editing?.id === t.id ? (
                    <input autoFocus aria-label="Edit task title" className="input !py-1.5 text-sm" value={editing.title}
                      onChange={(e) => setEditing({ id: t.id, title: e.target.value })}
                      onKeyDown={(e) => { if (e.key === "Enter") saveEdit(); if (e.key === "Escape") setEditing(null); }}
                      onBlur={saveEdit} />
                  ) : (
                    <button onClick={() => setEditing({ id: t.id, title: t.title })} title="Edit title" className={cn("block max-w-full truncate text-left text-sm hover:text-lime", t.done && "text-subtle line-through")}>{t.title}</button>
                  )}
                  {(projectName(t.projectId) || t.source || latestRun(t.id)) && (
                    <p className="flex flex-wrap items-center gap-x-2 text-xs text-subtle">
                      {projectName(t.projectId) && <span>{projectName(t.projectId)}</span>}
                      {t.source && <span>{t.source}</span>}
                      {(() => { const r = latestRun(t.id); const a = r && state.agents.find((x) => x.id === r.agentId); return r && a ? <Link href={`/dashboard/agents/${a.id}?run=${r.id}`} className="text-lime hover:text-lime-soft">Result from {a.name}</Link> : null; })()}
                    </p>
                  )}
                </div>
                <label className="sr-only" htmlFor={`pr-${t.id}`}>Priority for {t.title}</label>
                <select id={`pr-${t.id}`} value={t.priority} onChange={(e) => changePriority(t.id, e.target.value as Task["priority"])}
                  className={cn("rounded-full border bg-transparent px-2 py-0.5 text-xs outline-none", t.priority === "high" ? "border-danger/30 text-danger" : "border-line text-subtle")}>
                  <option value="high">High</option><option value="normal">Normal</option><option value="low">Low</option>
                </select>
                {!t.done && (
                  <button onClick={() => setWorkOn(t)} aria-label={`Work on "${t.title}" with AI`} title="Work on this with AI" className="rounded-lg p-1.5 text-subtle hover:bg-elevated hover:text-lime"><Sparkles className="size-4" /></button>
                )}
                <button onClick={() => remove(t)} aria-label={`Delete "${t.title}"`} className="rounded-lg p-1.5 text-subtle hover:bg-elevated hover:text-danger"><Trash2 className="size-4" /></button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <form onSubmit={add} noValidate className="card h-fit space-y-4 p-5">
        <h2 className="font-semibold">New task</h2>
        <Field label="Title" htmlFor="task-title" error={err}>
          <input id="task-title" className="input" value={title} aria-invalid={!!err} onChange={(e) => { setTitle(e.target.value); setErr(""); }} placeholder="What needs doing?" />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Priority" htmlFor="task-pr">
            <select id="task-pr" className="input" value={priority} onChange={(e) => setPriority(e.target.value as Task["priority"])}>
              <option value="high">High</option><option value="normal">Normal</option><option value="low">Low</option>
            </select>
          </Field>
          <Field label="Project" htmlFor="task-prj">
            <select id="task-prj" className="input" value={project} onChange={(e) => setProject(e.target.value)}>
              <option value="">None</option>
              {state.projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </Field>
        </div>
        <Button type="submit" className="w-full"><Plus className="size-4" /> Add task</Button>
      </form>

      <Modal open={!!workOn} onClose={() => setWorkOn(null)} title="Work on this task" description={workOn?.title}>
        {workOn && (
          <div className="space-y-2">
            <Link href={`/dashboard/assistant?prompt=${encodeURIComponent(taskPrompt(workOn, projectName(workOn.projectId)))}`}
              className="card card-hover flex items-center gap-3 p-4">
              <MessagesSquare className="size-5 shrink-0 text-lime" aria-hidden />
              <span><span className="block text-sm font-medium">Ask the Assistant</span><span className="block text-xs text-subtle">Opens a new conversation with this task filled in.</span></span>
            </Link>
            <p className="px-1 pt-3 text-[0.7rem] uppercase tracking-[0.14em] text-subtle">Run with an agent</p>
            {activeAgents.length === 0 ? (
              <p className="px-1 text-sm text-muted">No active agents. <Link href="/dashboard/agents" className="text-lime">Activate one in Agent Studio</Link>.</p>
            ) : (
              <ul className="space-y-1.5">
                {activeAgents.map((a) => (
                  <li key={a.id}>
                    <Link href={`/dashboard/agents/${a.id}?task=${workOn.id}`} className="flex items-center gap-3 rounded-xl border border-line px-3.5 py-2.5 text-sm transition-colors hover:border-lime/40">
                      <Bot className="size-4 shrink-0 text-lime" aria-hidden />
                      <span className="flex-1">{a.name}</span><span className="text-xs text-subtle">{a.category}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

/* ---------------- Projects ---------------- */
function ProjectsPanel({ onOpen }: { onOpen: (id: string) => void }) {
  const { state, update, log } = useStore();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [err, setErr] = useState("");

  const create = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return setErr("Project name must be at least 2 characters.");
    update((s) => ({ ...s, projects: [{ id: uid("prj"), name: name.trim(), description: desc.trim(), createdAt: new Date().toISOString() }, ...s.projects] }));
    log(`Project saved: ${name.trim()}`);
    toast({ title: "Project saved" });
    setName(""); setDesc(""); setErr(""); setOpen(false);
  };
  const remove = (id: string) => {
    update((s) => ({ ...s, projects: s.projects.filter((p) => p.id !== id), tasks: s.tasks.map((t) => (t.projectId === id ? { ...t, projectId: undefined } : t)) }));
    toast({ tone: "info", title: "Project deleted", text: "Its tasks were kept and unassigned." });
  };

  return (
    <div>
      <div className="mb-4 flex justify-end"><Button onClick={() => setOpen(true)}><Plus className="size-4" /> New project</Button></div>
      {state.projects.length === 0 ? (
        <EmptyState icon={FolderKanban} title="No saved projects" text="Projects group related tasks together." action={<Button onClick={() => setOpen(true)}>Create project</Button>} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {state.projects.map((p) => {
            const tasks = state.tasks.filter((t) => t.projectId === p.id);
            const done = tasks.filter((t) => t.done).length;
            return (
              <div key={p.id} className="card flex flex-col p-5">
                <FolderKanban className="size-5 text-lime" aria-hidden />
                <h3 className="mt-4 font-semibold">{p.name}</h3>
                <p className="mt-1 flex-1 text-sm text-muted">{p.description || "No description."}</p>
                <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-ink" role="progressbar" aria-label={`${p.name} progress`} aria-valuemin={0} aria-valuemax={tasks.length || 1} aria-valuenow={done}>
                  <div className="h-full bg-lime transition-all" style={{ width: tasks.length ? `${(done / tasks.length) * 100}%` : "0%" }} />
                </div>
                <p className="mt-2 text-xs text-subtle">{tasks.length === 0 ? "No tasks yet" : `${done} of ${tasks.length} tasks done`}</p>
                <div className="mt-4 flex gap-2 border-t border-line pt-4">
                  <Button size="sm" variant="secondary" onClick={() => onOpen(p.id)}>View tasks</Button>
                  <Button size="sm" variant="ghost" className="ml-auto" onClick={() => remove(p.id)} aria-label={`Delete ${p.name}`}><Trash2 className="size-4" /></Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
      <Modal open={open} onClose={() => setOpen(false)} title="New project">
        <form onSubmit={create} noValidate className="space-y-4">
          <Field label="Name" htmlFor="prj-name" error={err}><input id="prj-name" className="input" value={name} aria-invalid={!!err} onChange={(e) => { setName(e.target.value); setErr(""); }} /></Field>
          <Field label="Description" htmlFor="prj-desc"><textarea id="prj-desc" className="input" rows={3} value={desc} onChange={(e) => setDesc(e.target.value)} /></Field>
          <div className="flex justify-end gap-2"><Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button><Button type="submit">Save project</Button></div>
        </form>
      </Modal>
    </div>
  );
}

/* ---------------- Workflows ---------------- */
function WorkflowsPanel() {
  const { state, update, log } = useStore();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [steps, setSteps] = useState("");
  const [errs, setErrs] = useState<{ name?: string; steps?: string }>({});

  const create = (e: React.FormEvent) => {
    e.preventDefault();
    const list = steps.split("\n").map((s) => s.trim()).filter(Boolean);
    const er: typeof errs = {};
    if (name.trim().length < 2) er.name = "Name must be at least 2 characters.";
    if (list.length < 2) er.steps = "Add at least two steps, one per line.";
    setErrs(er);
    if (Object.keys(er).length) return;
    update((s) => ({ ...s, workflows: [{ id: uid("wf"), name: name.trim(), steps: list, enabled: true, createdAt: new Date().toISOString() }, ...s.workflows] }));
    log(`Workflow created: ${name.trim()}`);
    toast({ title: "Workflow created" });
    setName(""); setSteps(""); setOpen(false);
  };
  const toggle = (id: string, enabled: boolean) => update((s) => ({ ...s, workflows: s.workflows.map((w) => (w.id === id ? { ...w, enabled } : w)) }));
  const remove = (id: string) => { update((s) => ({ ...s, workflows: s.workflows.filter((w) => w.id !== id) })); toast({ tone: "info", title: "Workflow deleted" }); };
  const toTasks = (id: string) => {
    const wf = state.workflows.find((w) => w.id === id);
    if (!wf) return;
    const now = new Date().toISOString();
    update((s) => ({ ...s, tasks: [...wf.steps.map((st) => ({ id: uid("tsk"), title: `${wf.name}: ${st}`, done: false, priority: "normal" as const, createdAt: now })), ...s.tasks] }));
    log(`Workflow “${wf.name}” turned into ${wf.steps.length} tasks`);
    toast({ title: "Tasks created", text: `${wf.steps.length} steps added to Tasks.` });
  };

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted">Workflows are reusable step lists. Enabled workflows can be turned into tasks in one click.</p>
        <Button onClick={() => setOpen(true)}><Plus className="size-4" /> New workflow</Button>
      </div>
      {state.workflows.length === 0 ? (
        <EmptyState icon={WorkflowIcon} title="No workflows" text="Create a workflow to reuse a sequence of steps." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {state.workflows.map((w) => (
            <div key={w.id} className={cn("card p-5 transition-opacity", !w.enabled && "opacity-60")}>
              <div className="flex items-center gap-3">
                <WorkflowIcon className="size-5 text-lime" aria-hidden />
                <h3 className="flex-1 font-semibold">{w.name}</h3>
                <Switch checked={w.enabled} onChange={(v) => toggle(w.id, v)} label={`${w.enabled ? "Disable" : "Enable"} ${w.name}`} />
              </div>
              <ol className="mt-4 space-y-2">
                {w.steps.map((s, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm text-muted"><span className="grid size-5 shrink-0 place-items-center rounded-full border border-line text-[0.65rem]">{i + 1}</span>{s}</li>
                ))}
              </ol>
              <div className="mt-5 flex gap-2 border-t border-line pt-4">
                <Button size="sm" variant="secondary" disabled={!w.enabled} onClick={() => toTasks(w.id)}>Create tasks</Button>
                <Button size="sm" variant="ghost" className="ml-auto" onClick={() => remove(w.id)} aria-label={`Delete ${w.name}`}><Trash2 className="size-4" /></Button>
              </div>
            </div>
          ))}
        </div>
      )}
      <Modal open={open} onClose={() => setOpen(false)} title="New workflow">
        <form onSubmit={create} noValidate className="space-y-4">
          <Field label="Name" htmlFor="wf-name" error={errs.name}><input id="wf-name" className="input" value={name} aria-invalid={!!errs.name} onChange={(e) => setName(e.target.value)} /></Field>
          <Field label="Steps" htmlFor="wf-steps" error={errs.steps} hint="One step per line."><textarea id="wf-steps" className="input" rows={5} value={steps} aria-invalid={!!errs.steps} onChange={(e) => setSteps(e.target.value)} /></Field>
          <div className="flex justify-end gap-2"><Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button><Button type="submit">Create workflow</Button></div>
        </form>
      </Modal>
    </div>
  );
}

/* ---------------- Documents ---------------- */
function DocumentsPanel({ startNew, onStarted }: { startNew: boolean; onStarted: () => void }) {
  const { state, ready, update, log } = useStore();
  const toast = useToast();
  const [selected, setSelected] = useState<string | null>(null);
  const [draft, setDraft] = useState<{ title: string; content: string }>({ title: "", content: "" });
  const [err, setErr] = useState("");
  const [summarizing, setSummarizing] = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);
  const current = state.docs.find((d) => d.id === selected) ?? null;

  useEffect(() => {
    if (!ready) return;
    if (startNew) { newDoc(); onStarted(); return; }
    if (!selected && state.docs[0]) select(state.docs[0]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, startNew]);

  const select = (d: Doc) => { setSelected(d.id); setDraft({ title: d.title, content: d.content }); setErr(""); };
  const newDoc = () => {
    const d: Doc = { id: uid("doc"), title: "Untitled document", content: "", updatedAt: new Date().toISOString() };
    update((s) => ({ ...s, docs: [d, ...s.docs] }));
    select(d);
  };
  const dirty = current && (current.title !== draft.title || current.content !== draft.content);

  const save = () => {
    if (!current) return;
    if (!draft.title.trim()) return setErr("A document needs a title.");
    update((s) => ({ ...s, docs: s.docs.map((d) => (d.id === current.id ? { ...d, title: draft.title.trim(), content: draft.content, updatedAt: new Date().toISOString(), summary: d.content === draft.content ? d.summary : undefined } : d)) }));
    log(`Document saved: ${draft.title.trim()}`);
    toast({ title: "Document saved" });
  };

  const summarize = async () => {
    if (!current) return;
    if (draft.content.trim().length < 40) return toast({ tone: "error", title: "Not enough text", text: "Write at least a few sentences to summarise." });
    setSummarizing(true);
    try {
      const res = await aiClient.summarize(draft.content);
      const summary = { text: res.text, mode: res.mode };
      update((s) => ({ ...s, docs: s.docs.map((d) => (d.id === current.id ? { ...d, title: draft.title.trim() || d.title, content: draft.content, updatedAt: new Date().toISOString(), summary } : d)) }));
      toast({ title: summary.mode === "live" ? "AI summary generated" : "Simulated summary created", tone: summary.mode === "live" ? "success" : "info", text: summary.mode === "simulated" ? "Built from sentences already in your document. No AI model was used." : undefined });
    } catch (e) {
      toast({ tone: "error", title: "Summary failed", text: (e as Error).message });
    } finally {
      setSummarizing(false);
    }
  };

  const remove = () => {
    if (!current) return;
    const rest = state.docs.filter((d) => d.id !== current.id);
    update((s) => ({ ...s, docs: s.docs.filter((d) => d.id !== current.id) }));
    setConfirmDel(false);
    if (rest[0]) select(rest[0]); else setSelected(null);
    toast({ tone: "info", title: "Document deleted" });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
      <div>
        <Button variant="secondary" className="mb-3 w-full" onClick={newDoc}><Plus className="size-4" /> New document</Button>
        <p className="mb-2 px-1 text-xs uppercase tracking-[0.12em] text-subtle">Recent documents</p>
        {state.docs.length === 0 ? <p className="px-1 text-sm text-muted">No documents yet.</p> : (
          <ul className="space-y-1">
            {[...state.docs].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).map((d) => (
              <li key={d.id}>
                <button onClick={() => select(d)} aria-current={d.id === selected ? "true" : undefined}
                  className={cn("flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors", d.id === selected ? "bg-elevated" : "hover:bg-elevated/60")}>
                  <FileText className="mt-0.5 size-4 shrink-0 text-lime" aria-hidden />
                  <span className="min-w-0"><span className="block truncate text-sm">{d.title}</span><span className="block truncate text-xs text-subtle">{d.source ? `${d.source} · ` : ""}{timeAgo(d.updatedAt)}</span></span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {current ? (
        <div className="card p-5 md:p-6">
          <label htmlFor="doc-title" className="sr-only">Title</label>
          <input id="doc-title" value={draft.title} onChange={(e) => { setDraft({ ...draft, title: e.target.value }); setErr(""); }} aria-invalid={!!err}
            className="w-full bg-transparent font-display text-2xl font-semibold outline-none" />
          {err && <p className="mt-1 text-xs text-danger" role="alert">{err}</p>}
          {current.source && <p className="mt-1 text-xs text-subtle">{current.source}</p>}
          <label htmlFor="doc-body" className="sr-only">Content</label>
          <textarea id="doc-body" rows={12} value={draft.content} onChange={(e) => setDraft({ ...draft, content: e.target.value })} placeholder="Start writing…" className="input mt-4 leading-relaxed" />
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Button onClick={save} disabled={!dirty}>Save</Button>
            <Button variant="secondary" onClick={summarize} disabled={summarizing}>
              {summarizing ? <LoaderCircle className="size-4 animate-spin" /> : <Sparkles className="size-4" />} Summarise
            </Button>
            {dirty && <span className="text-xs text-warn">Unsaved changes</span>}
            <Button variant="ghost" className="ml-auto" onClick={() => setConfirmDel(true)} aria-label="Delete document"><Trash2 className="size-4" /></Button>
          </div>
          {current.summary && (
            <div className="mt-6 rounded-xl border border-line bg-ink/60 p-4">
              <div className="flex items-center gap-2">
                <Sparkles className="size-4 text-lime" aria-hidden />
                <p className="text-sm font-medium">Summary</p>
                <Badge tone={current.summary.mode === "live" ? "lime" : "info"} className="ml-auto">{current.summary.mode === "live" ? "AI-generated" : "Simulated · extractive"}</Badge>
              </div>
              <RichText text={current.summary.text} className="mt-3 text-sm leading-relaxed text-muted" />
            </div>
          )}
        </div>
      ) : (
        <EmptyState icon={FileText} title="No document selected" text="Create a document to start writing." action={<Button onClick={newDoc}>New document</Button>} />
      )}

      <Modal open={confirmDel} onClose={() => setConfirmDel(false)} title="Delete this document?" description="This can't be undone.">
        <div className="flex justify-end gap-2"><Button variant="ghost" onClick={() => setConfirmDel(false)}>Cancel</Button><Button variant="danger" onClick={remove}>Delete</Button></div>
      </Modal>
    </div>
  );
}
