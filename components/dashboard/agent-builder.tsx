"use client";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Bot, Check, LayoutTemplate, Plus, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { FeatureBanner } from "@/components/dashboard/shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { StatusDot } from "@/components/ui/status-dot";
import { useToast } from "@/components/ui/toast";
import { agentCategories, capabilitySuggestions, workflowTemplates, type Agent, type AgentCategory } from "@/lib/data/agents";
import { useStore } from "@/lib/store";
import { cn, uid } from "@/lib/utils";

const steps = [
  { key: "identity", label: "Identity" },
  { key: "capabilities", label: "Capabilities" },
  { key: "workflow", label: "Workflow" },
  { key: "instructions", label: "Instructions" },
] as const;
type StepKey = (typeof steps)[number]["key"];

interface Draft { name: string; category: AgentCategory; summary: string; capabilities: string[]; workflow: string[]; instructions: string }
type Errors = Partial<Record<"name" | "summary" | "capabilities" | "workflow" | "instructions", string>>;

const MAX_CAPS = 8;
const MAX_STEPS = 8;

function generateInstructions(d: Draft) {
  const lines = [
    `You are ${d.name || "this agent"}, a ${d.category.toLowerCase()} agent in the OBSID ecosystem.`,
    d.summary && `Purpose: ${d.summary.replace(/\.$/, "")}.`,
    d.capabilities.length && `You are good at: ${d.capabilities.join(", ").toLowerCase()}.`,
    d.workflow.length && `Work through these steps in order: ${d.workflow.map((s, i) => `${i + 1}) ${s}`).join(" ")}.`,
    "Be clear and concise. Ask for missing details instead of guessing.",
    d.category === "Finance" && "Explain concepts only. Never give personalised investment advice or price predictions.",
  ];
  return lines.filter(Boolean).join("\n");
}

export function AgentBuilder({ agent }: { agent?: Agent }) {
  const { state, update, log } = useStore();
  const toast = useToast();
  const router = useRouter();
  const editing = !!agent;
  const [step, setStep] = useState<StepKey>("identity");
  const [d, setD] = useState<Draft>(() => agent
    ? { name: agent.name, category: agent.category, summary: agent.summary, capabilities: agent.capabilities, workflow: agent.workflow ?? [], instructions: agent.instructions }
    : { name: "", category: "Assistant", summary: "", capabilities: [], workflow: [], instructions: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [customCap, setCustomCap] = useState("");
  const [instructionsTouched, setInstructionsTouched] = useState(editing);
  const idx = steps.findIndex((s) => s.key === step);

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => { setD((x) => ({ ...x, [k]: v })); setErrors((e) => ({ ...e, [k]: undefined })); };

  const validate = (upTo: StepKey): Errors => {
    const e: Errors = {};
    const order = steps.map((s) => s.key);
    const check = (k: StepKey) => order.indexOf(k) <= order.indexOf(upTo);
    if (check("identity")) {
      const name = d.name.trim();
      if (name.length < 2 || name.length > 40) e.name = "Name must be 2–40 characters.";
      else if (state.agents.some((a) => a.name.toLowerCase() === name.toLowerCase() && a.id !== agent?.id)) e.name = "An agent with this name already exists.";
      if (d.summary.trim().length < 10) e.summary = "Describe what the agent does (at least 10 characters).";
    }
    if (check("capabilities") && d.capabilities.length === 0) e.capabilities = "Choose at least one capability.";
    if (check("workflow") && d.workflow.filter((s) => s.trim()).length === 0) e.workflow = "Add at least one workflow step.";
    if (check("instructions")) {
      if (d.instructions.trim().length < 20) e.instructions = "Instructions should be at least 20 characters.";
      else if (d.instructions.length > 4000) e.instructions = "Keep instructions under 4,000 characters.";
    }
    return e;
  };

  const goTo = (target: StepKey) => {
    const tIdx = steps.findIndex((s) => s.key === target);
    if (tIdx > idx) {
      const e = validate(steps[tIdx - 1].key);
      setErrors(e);
      if (Object.keys(e).length) {
        const first = steps.find((s) => Object.keys(e).some((k) => stepOf(k) === s.key));
        if (first) setStep(first.key);
        return;
      }
    }
    if (target === "instructions" && !instructionsTouched) setD((x) => ({ ...x, instructions: generateInstructions(x) }));
    setStep(target);
  };

  const save = () => {
    const e = validate("instructions");
    setErrors(e);
    if (Object.keys(e).length) {
      const first = steps.find((s) => Object.keys(e).some((k) => stepOf(k) === s.key));
      if (first) setStep(first.key);
      return;
    }
    const clean = { name: d.name.trim(), category: d.category, summary: d.summary.trim(), capabilities: d.capabilities, workflow: d.workflow.map((s) => s.trim()).filter(Boolean), instructions: d.instructions.trim() };
    if (agent) {
      update((s) => ({ ...s, agents: s.agents.map((a) => (a.id === agent.id ? { ...a, ...clean } : a)) }));
      log(`Agent updated: ${clean.name}`);
      toast({ title: "Changes saved" });
      router.push(`/dashboard/agents/${agent.id}`);
    } else {
      const id = uid("agt");
      update((s) => ({ ...s, agents: [{ ...clean, id, status: "draft", createdAt: new Date().toISOString() }, ...s.agents] }));
      log(`Agent created: ${clean.name}`);
      toast({ title: `${clean.name} created`, text: "It starts as a draft. Activate it when you're ready." });
      router.push(`/dashboard/agents/${id}`);
    }
  };

  const toggleCap = (c: string) => {
    if (d.capabilities.includes(c)) set("capabilities", d.capabilities.filter((x) => x !== c));
    else if (d.capabilities.length < MAX_CAPS) set("capabilities", [...d.capabilities, c]);
    else toast({ tone: "error", title: `Up to ${MAX_CAPS} capabilities` });
  };
  const addCustomCap = () => {
    const c = customCap.trim().slice(0, 40);
    if (!c) return;
    if (!d.capabilities.some((x) => x.toLowerCase() === c.toLowerCase())) toggleCap(c);
    setCustomCap("");
  };

  const moveStep = (i: number, dir: -1 | 1) => {
    const w = [...d.workflow];
    const j = i + dir;
    if (j < 0 || j >= w.length) return;
    [w[i], w[j]] = [w[j], w[i]];
    set("workflow", w);
  };

  const suggestions = capabilitySuggestions[d.category];

  return (
    <div className="mx-auto max-w-6xl">
      <Link href={agent ? `/dashboard/agents/${agent.id}` : "/dashboard/agents"} className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg">
        <ArrowLeft className="size-4" /> {agent ? agent.name : "All agents"}
      </Link>
      <FeatureBanner className="mt-5" variant="streams" title={editing ? `Edit ${agent.name}` : "Build an agent"} text="Shape its purpose, what it's good at, and how it works through a task." />

      {/* Step rail */}
      <ol className="flex gap-1 overflow-x-auto rounded-full border border-line bg-ink/60 p-1 [scrollbar-width:none]" aria-label="Builder steps">
        {steps.map((s, i) => {
          const on = s.key === step;
          const done = i < idx;
          return (
            <li key={s.key} className={cn(on ? "flex-[2.2] sm:flex-1" : "flex-1")}>
              <button onClick={() => goTo(s.key)} aria-current={on ? "step" : undefined}
                className={cn("relative flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-full px-3 py-2 text-sm transition-colors", on ? "text-ink" : done ? "text-fg" : "text-muted hover:text-fg")}>
                {on && <motion.span layoutId="builder-step" className="absolute inset-0 rounded-full bg-lime" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
                <span className={cn("relative grid size-5 place-items-center rounded-full border text-[0.65rem]", on ? "border-ink/30" : done ? "border-lime/50 text-lime" : "border-line-strong")}>
                  {done ? <Check className="size-3" /> : i + 1}
                </span>
                <span className={cn("relative", !on && "sr-only sm:not-sr-only")}>{s.label}</span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_340px] lg:gap-8">
        <div className="card min-w-0 p-5 sm:p-7">
          <AnimatePresence mode="wait">
            <motion.div key={step} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.25 }}>
              {step === "identity" && (
                <div className="space-y-5">
                  <Field label="Name" htmlFor="b-name" error={errors.name}>
                    <input id="b-name" className="input" value={d.name} aria-invalid={!!errors.name} placeholder="e.g. Scout" onChange={(e) => set("name", e.target.value)} />
                  </Field>
                  <fieldset>
                    <legend className="text-sm font-medium">Category</legend>
                    <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {agentCategories.map((c) => (
                        <button key={c} type="button" onClick={() => set("category", c)} aria-pressed={d.category === c}
                          className={cn("rounded-xl border px-3 py-2.5 text-left text-sm transition-colors", d.category === c ? "border-lime/50 bg-lime/[0.07] text-fg" : "border-line text-muted hover:border-line-strong hover:text-fg")}>
                          {c}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                  <Field label="Description" htmlFor="b-summary" error={errors.summary} hint="One or two sentences shown on the agent card.">
                    <textarea id="b-summary" rows={3} className="input" value={d.summary} aria-invalid={!!errors.summary} placeholder="What does this agent help with?" onChange={(e) => set("summary", e.target.value)} />
                  </Field>
                </div>
              )}

              {step === "capabilities" && (
                <div>
                  <p className="text-sm font-medium">Suggested for {d.category}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {suggestions.map((c) => {
                      const on = d.capabilities.includes(c);
                      return (
                        <button key={c} type="button" onClick={() => toggleCap(c)} aria-pressed={on}
                          className={cn("inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm transition-colors", on ? "border-lime/50 bg-lime/10 text-fg" : "border-line text-muted hover:border-line-strong hover:text-fg")}>
                          {on ? <Check className="size-3.5 text-lime" /> : <Plus className="size-3.5" />}{c}
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-6 flex gap-2">
                    <label htmlFor="b-cap" className="sr-only">Custom capability</label>
                    <input id="b-cap" className="input" placeholder="Add your own capability" value={customCap}
                      onChange={(e) => setCustomCap(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addCustomCap(); } }} />
                    <Button variant="secondary" onClick={addCustomCap} disabled={!customCap.trim()}>Add</Button>
                  </div>
                  <p className="mb-2 mt-7 text-sm font-medium">Selected</p>
                  {d.capabilities.length === 0 ? (
                    <p className="text-sm text-subtle">Nothing selected yet.</p>
                  ) : (
                    <ul className="flex flex-wrap gap-2">
                      {d.capabilities.map((c) => (
                        <li key={c} className="inline-flex items-center gap-1 rounded-full bg-elevated py-1 pl-3 pr-1 text-sm">
                          {c}
                          <button onClick={() => toggleCap(c)} aria-label={`Remove ${c}`} className="rounded-full p-1 text-subtle hover:bg-ink hover:text-fg"><X className="size-3" /></button>
                        </li>
                      ))}
                    </ul>
                  )}
                  {errors.capabilities && <p role="alert" className="mt-3 text-xs text-danger">{errors.capabilities}</p>}
                </div>
              )}

              {step === "workflow" && (
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm text-muted">The ordered steps this agent follows on every run.</p>
                    <Button size="sm" variant="ghost" onClick={() => set("workflow", workflowTemplates[d.category])}><LayoutTemplate className="size-4" /> Use {d.category} template</Button>
                  </div>
                  <WorkflowEditor steps={d.workflow} onChange={(w) => set("workflow", w)} onMove={moveStep} />
                  {errors.workflow && <p role="alert" className="mt-3 text-xs text-danger">{errors.workflow}</p>}
                </div>
              )}

              {step === "instructions" && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm text-muted">Sent with every run as the agent's system instructions.</p>
                    <Button size="sm" variant="ghost" onClick={() => { set("instructions", generateInstructions(d)); setInstructionsTouched(false); }}>
                      <Sparkles className="size-4" /> Regenerate from configuration
                    </Button>
                  </div>
                  <Field label="Instructions" htmlFor="b-ins" error={errors.instructions} hint="Generated from your configuration. Edit freely.">
                    <textarea id="b-ins" rows={9} className="input font-mono text-[0.82rem] leading-relaxed" value={d.instructions} aria-invalid={!!errors.instructions}
                      onChange={(e) => { set("instructions", e.target.value); setInstructionsTouched(true); }} />
                  </Field>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="mt-8 flex items-center justify-between gap-3 border-t border-line pt-5">
            <Button variant="ghost" onClick={() => (idx === 0 ? router.push(agent ? `/dashboard/agents/${agent.id}` : "/dashboard/agents") : goTo(steps[idx - 1].key))}>
              {idx === 0 ? "Cancel" : <><ArrowLeft className="size-4" /> Back</>}
            </Button>
            {idx < steps.length - 1 ? (
              <Button onClick={() => goTo(steps[idx + 1].key)}>Next <ArrowRight className="size-4" /></Button>
            ) : (
              <Button onClick={save}>{editing ? "Save changes" : "Create agent"}</Button>
            )}
          </div>
        </div>

        {/* Live preview */}
        <aside className="lg:sticky lg:top-24 lg:self-start" aria-label="Agent preview">
          <p className="mb-2 px-1 text-[0.7rem] uppercase tracking-[0.16em] text-subtle">Preview</p>
          <div className="card relative overflow-hidden p-5">
            <div className="glow-layer pointer-events-none absolute -right-16 -top-16 size-48 bg-[radial-gradient(closest-side,rgba(245,245,245,0.12),transparent)]" aria-hidden />
            <div className="relative flex items-start justify-between gap-3">
              <span className="grid size-11 place-items-center rounded-xl border border-lime/30 bg-lime/10 text-lime"><Bot className="size-5" aria-hidden /></span>
              <Badge><StatusDot status={agent?.status ?? "draft"} /> {agent ? agent.status.charAt(0).toUpperCase() + agent.status.slice(1) : "Draft"}</Badge>
            </div>
            <p className="relative mt-4 font-display text-xl tracking-tight">{d.name.trim() || "Untitled agent"}</p>
            <p className="relative text-[0.7rem] uppercase tracking-[0.14em] text-subtle">{d.category}</p>
            <p className="relative mt-3 text-sm text-muted">{d.summary.trim() || "Your description will appear here."}</p>
            {d.capabilities.length > 0 && (
              <ul className="relative mt-4 flex flex-wrap gap-1.5">
                {d.capabilities.map((c) => <li key={c} className="rounded-full border border-line px-2.5 py-0.5 text-xs text-muted">{c}</li>)}
              </ul>
            )}
            {d.workflow.filter((s) => s.trim()).length > 0 && (
              <div className="relative mt-5 border-t border-line pt-4">
                <p className="text-[0.7rem] uppercase tracking-[0.14em] text-subtle">Workflow</p>
                <WorkflowPreview steps={d.workflow.filter((s) => s.trim())} />
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

function stepOf(field: string): StepKey {
  return field === "name" || field === "summary" ? "identity" : (field as StepKey);
}

/** Visual workflow editor: connected nodes, editable labels, reorder and remove. */
function WorkflowEditor({ steps: list, onChange, onMove }: { steps: string[]; onChange: (w: string[]) => void; onMove: (i: number, dir: -1 | 1) => void }) {
  const [draft, setDraft] = useState("");
  const add = () => {
    const v = draft.trim();
    if (!v || list.length >= MAX_STEPS) return;
    onChange([...list, v.slice(0, 80)]);
    setDraft("");
  };
  return (
    <div className="mt-6">
      {list.length === 0 && <p className="mb-4 rounded-xl border border-dashed border-line-strong px-4 py-6 text-center text-sm text-muted">No steps yet. Add one below or use the template.</p>}
      <ol className="relative">
        {list.map((s, i) => (
          <li key={i} className="relative flex gap-4 pb-3">
            {/* connector */}
            {(i < list.length - 1 || list.length < MAX_STEPS) && <span className="absolute left-[15px] top-8 h-[calc(100%-1.25rem)] w-px bg-gradient-to-b from-lime/50 to-line-strong" aria-hidden />}
            <span className="relative z-10 mt-1 grid size-8 shrink-0 place-items-center rounded-full border border-lime/40 bg-ink text-xs font-medium text-lime shadow-[0_0_16px_-4px_rgba(245,245,245,0.6)]">{i + 1}</span>
            <div className="flex min-w-0 flex-1 items-center gap-1.5 rounded-xl border border-line bg-ink/50 p-1.5 pl-3 focus-within:border-lime/40">
              <label htmlFor={`wf-step-${i}`} className="sr-only">Step {i + 1}</label>
              <input id={`wf-step-${i}`} value={s} maxLength={80} onChange={(e) => onChange(list.map((x, k) => (k === i ? e.target.value : x)))}
                className="min-w-0 flex-1 bg-transparent py-1.5 text-sm outline-none" />
              <button onClick={() => onMove(i, -1)} disabled={i === 0} aria-label={`Move step ${i + 1} up`} className="rounded-lg p-1.5 text-subtle hover:bg-elevated hover:text-fg disabled:opacity-30"><ArrowUp className="size-3.5" /></button>
              <button onClick={() => onMove(i, 1)} disabled={i === list.length - 1} aria-label={`Move step ${i + 1} down`} className="rounded-lg p-1.5 text-subtle hover:bg-elevated hover:text-fg disabled:opacity-30"><ArrowDown className="size-3.5" /></button>
              <button onClick={() => onChange(list.filter((_, k) => k !== i))} aria-label={`Remove step ${i + 1}`} className="rounded-lg p-1.5 text-subtle hover:bg-elevated hover:text-danger"><X className="size-3.5" /></button>
            </div>
          </li>
        ))}
        {list.length < MAX_STEPS && (
          <li className="flex gap-4">
            <span className="mt-1 grid size-8 shrink-0 place-items-center rounded-full border border-dashed border-line-strong text-subtle"><Plus className="size-3.5" aria-hidden /></span>
            <div className="flex flex-1 gap-2">
              <label htmlFor="wf-new" className="sr-only">New step</label>
              <input id="wf-new" className="input" placeholder="Describe the next step" value={draft} onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }} />
              <Button variant="secondary" onClick={add} disabled={!draft.trim()}>Add</Button>
            </div>
          </li>
        )}
      </ol>
      {list.length >= MAX_STEPS && <p className="mt-2 text-xs text-subtle">Workflows can have up to {MAX_STEPS} steps.</p>}
    </div>
  );
}

/** Read-only workflow chain, used in previews and the agent detail page. */
export function WorkflowPreview({ steps: list, activeIndex = -1, doneUpTo = -1 }: { steps: string[]; activeIndex?: number; doneUpTo?: number }) {
  const items = useMemo(() => list, [list]);
  return (
    <ol className="mt-3 space-y-0">
      {items.map((s, i) => {
        const done = i <= doneUpTo;
        const active = i === activeIndex;
        return (
          <li key={`${i}-${s}`} className="relative flex gap-3 pb-3 last:pb-0">
            {i < items.length - 1 && <span className={cn("absolute left-[9px] top-5 h-[calc(100%-0.75rem)] w-px transition-colors duration-500", done ? "bg-lime/60" : "bg-line-strong")} aria-hidden />}
            <span className={cn("relative z-10 mt-0.5 grid size-[19px] shrink-0 place-items-center rounded-full border transition-all duration-500",
              done ? "border-lime/70 bg-lime/15" : active ? "border-lime bg-ink" : "border-line-strong bg-ink")}>
              <span className={cn("size-1.5 rounded-full transition-colors duration-500", done ? "bg-lime" : active ? "pulse-soft bg-lime" : "bg-transparent")} />
            </span>
            <span className={cn("text-sm transition-colors duration-500", done || active ? "text-fg" : "text-muted")}>{s}</span>
          </li>
        );
      })}
    </ol>
  );
}
