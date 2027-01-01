"use client";
import { AnimatePresence, motion } from "framer-motion";
import {  Activity, ArrowUp, Bot, Check, ClipboardList, Copy, FilePlus2, History, Lightbulb, ListPlus, MessageSquarePlus, MessagesSquare, Pencil, PenLine,
  RotateCcw, Search, Sparkles, Square, Trash2, TriangleAlert, Wallet, type LucideIcon, BriefcaseBusiness } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { RichText } from "@/components/ui/rich-text";
import { ShareButton } from "@/components/ui/share-button";
import { workspaceContext } from "@/lib/client/workspace-context";
import { useToast } from "@/components/ui/toast";
import { TypingDots } from "@/components/ui/typing";
import { aiClient } from "@/lib/client/ai";
import { addDoc, addTasks, extractActions } from "@/lib/client/ecosystem";
import { createTypewriter } from "@/lib/client/typewriter";
import { isAbort } from "@/lib/client/http";
import type { Agent, AgentCategory } from "@/lib/data/agents";
import { titleFrom, useStore, type ChatMessage, type Conversation } from "@/lib/store";
import { useAiStatus } from "@/lib/use-ai-status";
import { cn, timeAgo, uid } from "@/lib/utils";

type Prompt = { icon: LucideIcon; label: string; text: string };

const basePrompts: Prompt[] = [
  { icon: Lightbulb, label: "Learn", text: "What is OBSID?" },
  { icon: ClipboardList, label: "Plan", text: "Help me plan a product launch checklist" },
  { icon: Wallet, label: "Understand", text: "What's the difference between bonds and equities?" },
  { icon: PenLine, label: "Draft", text: "Draft a short welcome message for a new team member" },
];
const followUps: Record<AgentCategory | "default", string[]> = {
  default: ["What are OBSID AI Agents?", "Make a checklist for this", "Draft a message about it"],
  Assistant: ["Draft a reply to a customer", "Help me plan my week"],
  Research: ["Summarise this topic", "What questions should I ask?"],
  Automation: ["Plan the workflow for a launch", "Prepare an onboarding checklist"],
  Finance: ["Explain the risks of equities", "What is diversification?"],
  Developer: ["Design an endpoint for user settings", "Draft types for a task API"],
};

const spec = (a: Agent | null) => a ? { name: a.name, category: a.category, instructions: a.instructions, capabilities: a.capabilities, workflow: a.workflow } : undefined;

export function AssistantView() {
  const { state, ready, update, log } = useStore();
  const live = useAiStatus();
  const toast = useToast();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // text of the reply that is currently streaming in (empty when idle)
  const [stream, setStream] = useState("");
  const [historyOpen, setHistoryOpen] = useState(false);
  const [toDelete, setToDelete] = useState<Conversation | null>(null);
  const [draftAgentId, setDraftAgentId] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  // set synchronously so a fast double Enter can't send the same message twice
  const busyRef = useRef(false);
  const endRef = useRef<HTMLDivElement>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);
  const params = useSearchParams();
  // "Use my workspace": the visitor's own tasks, documents, and runs go with each question when on
  const [useWs, setUseWs] = useState(false);
  useEffect(() => { try { setUseWs(localStorage.getItem("obsid:useWorkspace") === "1"); } catch { /* storage unavailable */ } }, []);
  const toggleWs = (v: boolean) => { setUseWs(v); try { localStorage.setItem("obsid:useWorkspace", v ? "1" : "0"); } catch { /* storage unavailable */ } };
  const router = useRouter();

  // ?agent=<id> starts a new conversation with that agent; ?new=1 starts a blank one
  useEffect(() => {
    if (!ready) return;
    const a = params.get("agent");
    const prompt = params.get("prompt");
    if (params.get("workspace") === "1") toggleWs(true);
    if (a || params.get("new") || prompt) {
      update((s) => ({ ...s, activeConversationId: null }));
      setDraftAgentId(a && state.agents.some((x) => x.id === a) ? a : null);
      // a prompt handed over from Workspace or Finance is placed in the composer, not sent
      if (prompt) { setInput(prompt.slice(0, 4000)); setTimeout(() => taRef.current?.focus(), 50); }
      router.replace("/dashboard/assistant");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, params]);

  const conversation = state.conversations.find((c) => c.id === state.activeConversationId) ?? null;
  const messages = conversation?.messages ?? [];
  const activeAgents = state.agents.filter((a) => a.status === "active");
  const agentId = conversation ? conversation.agentId : draftAgentId;
  const agent = state.agents.find((a) => a.id === agentId) ?? null;
  const agentUsable = !agent || agent.status === "active";

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: stream ? "auto" : "smooth", block: "end" }); }, [messages.length, loading, error, conversation?.id, stream]);
  useEffect(() => {
    const ta = taRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = `${Math.min(ta.scrollHeight, 180)}px`;
  }, [input]);
  useEffect(() => () => abortRef.current?.abort(), []);
  useEffect(() => { setError(null); }, [conversation?.id]);

  const patch = (id: string, fn: (c: Conversation) => Conversation) =>
    update((s) => ({ ...s, conversations: s.conversations.map((c) => (c.id === id ? fn(c) : c)) }));

  const request = async (convId: string, history: ChatMessage[], a: Agent | null) => {
    if (busyRef.current) return;
    busyRef.current = true;
    setLoading(true);
    setError(null);
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    // the reply streams in and is revealed smoothly by a typewriter
    let text = "", meta = { mode: (live === false ? "simulated" : "live") as ChatMessage["mode"], usedMarketData: false };
    const withWs = useWs;
    const tw = createTypewriter(setStream);
    const commit = (content: string) => {
      const now = new Date().toISOString();
      patch(convId, (c) => ({ ...c, updatedAt: now, messages: [...c.messages, { id: uid("msg"), role: "assistant", content, mode: meta.mode, agentId: a?.id, createdAt: now, usedMarketData: meta.usedMarketData, usedWorkspace: withWs || undefined }] }));
    };
    try {
      // recent context window; it must start with a user turn
      const window = history.slice(-24);
      while (window.length > 1 && window[0].role !== "user") window.shift();
      const res = await aiClient.chatStream(window.map(({ role, content }) => ({ role, content })), spec(a), {
        signal: ctrl.signal, watchlist: state.watchlist, workspace: withWs ? workspaceContext(state) : undefined,
        onMeta: (m) => { meta = { mode: m.mode, usedMarketData: m.usedMarketData }; },
        onDelta: (t) => { text = t; tw.push(t); },
      });
      meta = { mode: res.mode, usedMarketData: Boolean(res.usedMarketData) };
      await tw.finish();
      commit(res.text);
    } catch (e) {
      if (isAbort(e)) {
        // keep what was already written, clearly marked as stopped
        if (text.trim()) commit(`${text.trimEnd()}\n\n*Stopped before finishing.*`);
        toast({ tone: "info", title: "Response stopped" });
      } else {
        if (text.trim()) commit(`${text.trimEnd()}\n\n*The response was interrupted.*`);
        setError((e as Error).message);
      }
    } finally {
      tw.stop();
      setStream("");
      setLoading(false);
      busyRef.current = false;
      abortRef.current = null;
    }
  };

  // Move an answer into the Workspace
  const saveDoc = (m: ChatMessage) => {
    const title = conversation?.title ?? "Assistant answer";
    update((s) => addDoc(s, title, m.content, `Saved from ${agent?.name ?? "Assistant"}`).state);
    log(`Saved an answer to Workspace: ${title}`);
    toast({ title: "Saved to Workspace", text: "Find it under Workspace → Documents." });
  };
  const createTasks = (m: ChatMessage) => {
    const items = extractActions(m.content);
    if (!items.length) return toast({ tone: "info", title: "No action items found", text: "Ask for a plan with next steps, then try again." });
    const source = `From ${agent?.name ?? "Assistant"}`;
    // count against the current state now: a setState updater runs later, after the toast
    const added = addTasks(state, items, source).added;
    update((s) => addTasks(s, items, source).state);
    log(`Created tasks from a conversation`);
    toast({ title: added ? `${added} task${added === 1 ? "" : "s"} added` : "Tasks already exist", text: added ? "Open Workspace → Tasks to manage them." : "Those items are already open tasks." });
  };

  const send = (text: string) => {
    const content = text.trim();
    if (!content || loading || busyRef.current || !agentUsable) return;
    if (content.length > 12000) return setError("Message is too long (max 12,000 characters).");
    const now = new Date().toISOString();
    const msg: ChatMessage = { id: uid("msg"), role: "user", content, createdAt: now };
    let convId = conversation?.id;
    let history: ChatMessage[];
    if (!convId) {
      convId = uid("cnv");
      history = [msg];
      const conv: Conversation = { id: convId, title: titleFrom(content), agentId: draftAgentId, messages: history, createdAt: now, updatedAt: now };
      update((s) => ({ ...s, conversations: [conv, ...s.conversations], activeConversationId: conv.id }));
      log(`Started a conversation${agent ? ` with ${agent.name}` : ""}`);
    } else {
      history = [...messages, msg];
      patch(convId, (c) => ({ ...c, updatedAt: now, messages: history }));
    }
    setInput("");
    void request(convId, history, agent);
  };

  const retry = () => {
    if (conversation && messages.length && messages[messages.length - 1].role === "user") void request(conversation.id, messages, agent);
  };

  const newConversation = () => {
    abortRef.current?.abort();
    update((s) => ({ ...s, activeConversationId: null }));
    setDraftAgentId(null);
    setInput("");
    setHistoryOpen(false);
    taRef.current?.focus();
  };

  const open = (id: string) => {
    abortRef.current?.abort();
    update((s) => ({ ...s, activeConversationId: id }));
    setHistoryOpen(false);
  };

  const remove = (c: Conversation) => {
    if (c.id === conversation?.id) abortRef.current?.abort();
    update((s) => ({ ...s, conversations: s.conversations.filter((x) => x.id !== c.id), activeConversationId: s.activeConversationId === c.id ? null : s.activeConversationId }));
    setToDelete(null);
    toast({ tone: "info", title: "Conversation deleted" });
  };

  const rename = (id: string, title: string) => patch(id, (c) => ({ ...c, title: titleFrom(title) }));

  const setAgent = (id: string | null) => {
    if (conversation) patch(conversation.id, (c) => ({ ...c, agentId: id }));
    else setDraftAgentId(id);
  };

  const prompts: Prompt[] = agent
    ? [...followUps[agent.category].map((t, i): Prompt => ({ icon: [Lightbulb, ClipboardList][i % 2], label: agent.category, text: t })), ...basePrompts.slice(0, 2)]
    : basePrompts;
  const lastIsAssistant = messages.length > 0 && messages[messages.length - 1].role === "assistant";
  const chips = followUps[agent?.category ?? "default"];

  const sidebar = (
    <ConversationList
      conversations={state.conversations}
      activeId={conversation?.id ?? null}
      agents={state.agents}
      onNew={newConversation}
      onOpen={open}
      onRename={rename}
      onDelete={setToDelete}
      ready={ready}
    />
  );

  return (
    <div className="mx-auto grid h-[calc(100dvh-4rem-3rem)] max-w-6xl gap-6 md:h-[calc(100dvh-4rem-5rem)] lg:grid-cols-[270px_1fr]">
      <aside className="hidden min-h-0 lg:flex lg:flex-col" aria-label="Conversation history">{sidebar}</aside>

      <section className="flex min-h-0 min-w-0 flex-col" aria-label="Conversation">
        {/* Header */}
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" className="lg:hidden" onClick={() => setHistoryOpen(true)} aria-label="Open conversation history">
            <History className="size-4" /> History
          </Button>
          <div className="min-w-0 flex-1">
            {conversation ? (
              <EditableTitle key={conversation.id} value={conversation.title} onSave={(t) => rename(conversation.id, t)} />
            ) : (
              <h1 className="truncate font-display text-lg font-medium tracking-tight md:text-xl">New conversation</h1>
            )}
          </div>
          <div className="relative">
            <label htmlFor="chat-agent" className="sr-only">Talk to</label>
            <Bot className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-lime" aria-hidden />
            <select id="chat-agent" className="input h-9 !rounded-full !py-0 pl-8 pr-8 text-sm" value={agentId ?? ""} disabled={loading}
              onChange={(e) => setAgent(e.target.value || null)}>
              <option value="">OBSID Assistant</option>
              {activeAgents.map((a) => <option key={a.id} value={a.id}>{a.name} · {a.category}</option>)}
              {agent && agent.status !== "active" && <option value={agent.id}>{agent.name} (paused)</option>}
            </select>
          </div>
          {live === false && <Badge tone="info" className="hidden sm:inline-flex">Simulated</Badge>}
        </div>

        {/* Messages */}
        <div className="relative min-h-0 flex-1 overflow-y-auto rounded-[1.25rem] border border-line bg-ink/40" aria-live="polite" aria-busy={loading}>
          {live === false && (
            <p className="sticky top-0 z-10 flex items-center justify-center gap-2 border-b border-line bg-base/85 px-4 py-2 text-center text-xs text-info backdrop-blur">
              <Sparkles className="size-3.5" aria-hidden /> Simulated mode. Replies come from built-in templates, not an AI model.
            </p>
          )}
          <div className="px-4 py-6 md:px-8">
            {!ready ? (
              <div className="space-y-4" aria-label="Loading conversation">
                {[0, 1].map((i) => <div key={i} className={cn("h-14 animate-pulse rounded-2xl bg-elevated/60", i ? "ml-auto w-1/2" : "w-2/3")} />)}
              </div>
            ) : messages.length === 0 && !loading ? (
              <div className="mx-auto flex max-w-xl flex-col items-center py-6 text-center md:py-12">
                <span className="relative grid size-14 place-items-center rounded-2xl border border-lime/30 bg-lime/10 text-lime shadow-[0_0_40px_-8px_rgba(245,245,245,0.5)]">
                  {agent ? <Bot className="size-6" aria-hidden /> : <Sparkles className="size-6" aria-hidden />}
                </span>
                <h2 className="mt-5 font-display text-2xl font-medium tracking-tight">{agent ? `Talk to ${agent.name}` : "How can I help?"}</h2>
                <p className="mt-2 max-w-sm text-sm text-muted">{agent ? agent.summary : "Ask a question, plan something, or draft a message. Conversations are saved in this browser."}</p>
                {!agentUsable && <p className="mt-4 rounded-xl border border-warn/30 bg-warn/5 px-3 py-2 text-sm text-warn">{agent?.name} is paused. Activate it in Agent Studio to chat.</p>}
                <div className="mt-8 grid w-full gap-2.5 sm:grid-cols-2">
                  {prompts.map((p) => (
                    <button key={p.text} onClick={() => send(p.text)} disabled={!agentUsable}
                      className="card card-hover group flex items-start gap-3 p-4 text-left disabled:opacity-50">
                      <p.icon className="mt-0.5 size-4 shrink-0 text-lime" aria-hidden />
                      <span>
                        <span className="block text-[0.7rem] uppercase tracking-[0.14em] text-subtle">{p.label}</span>
                        <span className="mt-1 block text-sm text-muted transition-colors group-hover:text-fg">{p.text}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <ul className="mx-auto max-w-3xl space-y-7">
                {messages.map((m) => <MessageRow key={m.id} m={m} title={conversation?.title ?? "OBSID answer"} agents={state.agents} onSaveDoc={saveDoc} onCreateTasks={createTasks} />)}
                {loading && (stream ? (
                  <li className="flex gap-3.5" aria-live="off">
                    <Avatar agent={agent} />
                    <div className="min-w-0 flex-1">
                      <span className="text-sm font-medium">{agent?.name ?? "OBSID Assistant"}</span>
                      <RichText text={`${stream}▍`} className="mt-2 text-[0.95rem] leading-relaxed text-fg/90" />
                    </div>
                  </li>
                ) : (
                  <li className="flex gap-3.5">
                    <Avatar agent={agent} />
                    <div className="pt-1.5"><TypingDots label={live === false ? "Preparing a simulated response" : "Thinking"} /></div>
                  </li>
                ))}
                {error && (
                  <li role="alert" className="flex flex-wrap items-center gap-3 rounded-xl border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger">
                    <TriangleAlert className="size-4 shrink-0" aria-hidden />
                    <span className="flex-1">{error}</span>
                    <Button variant="ghost" size="sm" onClick={retry}><RotateCcw className="size-3.5" /> Retry</Button>
                  </li>
                )}
                {lastIsAssistant && !loading && !error && (
                  <li className="flex flex-wrap gap-2 pl-[2.9rem]" aria-label="Suggested follow-ups">
                    {chips.map((c) => (
                      <button key={c} onClick={() => send(c)} disabled={!agentUsable} className="rounded-full border border-line bg-surface/60 px-3 py-1.5 text-xs text-muted transition-colors hover:border-lime/40 hover:text-fg disabled:opacity-50">{c}</button>
                    ))}
                  </li>
                )}
              </ul>
            )}
            <div ref={endRef} />
          </div>
        </div>

        {/* Composer */}
        <form onSubmit={(e) => { e.preventDefault(); send(input); }}
          className="mt-3 flex items-end gap-2 rounded-[1.25rem] border border-line bg-surface p-2 transition-colors focus-within:border-lime/50 focus-within:shadow-[0_0_0_4px_rgba(245,245,245,0.06)]">
          <label htmlFor="chat-input" className="sr-only">Message</label>
          <textarea
            id="chat-input"
            ref={taRef}
            rows={1}
            value={input}
            disabled={!agentUsable}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }}
            placeholder={agent ? `Message ${agent.name}…` : "Message the OBSID Assistant…"}
            className="max-h-[180px] flex-1 resize-none bg-transparent px-3 py-2.5 text-[0.95rem] outline-none placeholder:text-subtle disabled:opacity-50"
          />
          {loading ? (
            <Button size="sm" variant="secondary" className="size-10 !px-0" aria-label="Stop response" onClick={() => abortRef.current?.abort()}><Square className="size-4" /></Button>
          ) : (
            <Button type="submit" size="sm" className="size-10 !px-0" aria-label="Send message" disabled={!input.trim() || !agentUsable}><ArrowUp className="size-4" /></Button>
          )}
        </form>
        <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
          <button type="button" onClick={() => toggleWs(!useWs)} aria-pressed={useWs}
            className={cn("inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs transition-colors", useWs ? "border-lime/50 bg-lime/10 text-fg" : "border-line text-subtle hover:border-line-strong hover:text-fg")}>
            <BriefcaseBusiness className="size-3" aria-hidden /> Use my workspace{useWs ? " · On" : ""}
          </button>
          <p className="text-xs text-subtle">Enter to send · Shift + Enter for a new line</p>
        </div>
      </section>

      <Modal open={historyOpen} onClose={() => setHistoryOpen(false)} title="Conversations">
        <div className="h-[60dvh]">{sidebar}</div>
      </Modal>
      <Modal open={!!toDelete} onClose={() => setToDelete(null)} title="Delete this conversation?" description={toDelete ? `“${toDelete.title}” will be removed from this browser.` : undefined}>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setToDelete(null)}>Cancel</Button>
          <Button variant="danger" onClick={() => toDelete && remove(toDelete)}>Delete</Button>
        </div>
      </Modal>
    </div>
  );
}

function Avatar({ agent }: { agent: Agent | null | undefined }) {
  return (
    <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full border border-lime/25 bg-lime/10 text-[0.8rem] font-medium text-lime">
      {agent ? agent.name.charAt(0) : <Sparkles className="size-3.5" aria-hidden />}
    </span>
  );
}

function MessageRow({ m, title, agents, onSaveDoc, onCreateTasks }: { m: ChatMessage; title: string; agents: Agent[]; onSaveDoc: (m: ChatMessage) => void; onCreateTasks: (m: ChatMessage) => void }) {
  const [copied, setCopied] = useState(false);
  const actions = m.role === "assistant" ? extractActions(m.content).length : 0;
  const agent = agents.find((a) => a.id === m.agentId);
  if (m.role === "user")
    return (
      <motion.li initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="flex justify-end">
        <p className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md border border-lime/15 bg-lime/[0.07] px-4 py-2.5 text-[0.95rem] leading-relaxed">{m.content}</p>
      </motion.li>
    );
  const copy = async () => {
    try { await navigator.clipboard.writeText(m.content); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { /* clipboard blocked */ }
  };
  return (
    <motion.li initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="group flex gap-3.5">
      <Avatar agent={agent} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium">{agent?.name ?? "OBSID Assistant"}</span>
          {m.mode === "simulated" && <Badge tone="info">Simulated response</Badge>}
          {m.usedMarketData && <Badge tone="lime"><Activity className="size-3" aria-hidden /> Finnhub market data</Badge>}
          {m.usedWorkspace && <Badge tone="lime"><BriefcaseBusiness className="size-3" aria-hidden /> Your workspace</Badge>}
        </div>
        <RichText text={m.content} className="mt-2 text-[0.95rem] leading-relaxed text-fg/90" />
        <div className="mt-2 flex flex-wrap gap-1 opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100">
          <button onClick={copy} className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs text-subtle hover:bg-elevated hover:text-fg" aria-label="Copy response">
            {copied ? <Check className="size-3.5 text-lime" /> : <Copy className="size-3.5" />} {copied ? "Copied" : "Copy"}
          </button>
          <button onClick={() => onSaveDoc(m)} className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs text-subtle hover:bg-elevated hover:text-fg" aria-label="Save this answer to Workspace documents">
            <FilePlus2 className="size-3.5" /> Save to Workspace
          </button>
          {actions > 0 && (
            <button onClick={() => onCreateTasks(m)} className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs text-subtle hover:bg-elevated hover:text-fg" aria-label={`Create ${actions} tasks from this answer`}>
              <ListPlus className="size-3.5" /> Create {actions} task{actions === 1 ? "" : "s"}
            </button>
          )}
          <ShareButton compact item={{ title, text: m.content, source: agent?.name ?? "OBSID Assistant", mode: m.mode === "simulated" ? "simulated" : "live" }} />
        </div>
      </div>
    </motion.li>
  );
}

function EditableTitle({ value, onSave }: { value: string; onSave: (v: string) => void }) {
  const [editing, setEditing] = useState(false);
  const [v, setV] = useState(value);
  if (editing)
    return (
      <input autoFocus aria-label="Conversation title" value={v} onChange={(e) => setV(e.target.value)}
        onBlur={() => { if (editing) { if (v.trim()) onSave(v); setEditing(false); } }}
        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (v.trim()) onSave(v); setEditing(false); } if (e.key === "Escape") { setV(value); setEditing(false); } }}
        className="input h-9 font-display text-base" />
    );
  return (
    <button onClick={() => { setV(value); setEditing(true); }} className="group flex max-w-full items-center gap-2 text-left" aria-label={`Rename conversation: ${value}`}>
      <h1 className="truncate font-display text-lg font-medium tracking-tight md:text-xl">{value}</h1>
      <Pencil className="size-3.5 shrink-0 text-subtle opacity-0 transition-opacity group-hover:opacity-100" aria-hidden />
    </button>
  );
}

function ConversationList({ conversations, activeId, agents, onNew, onOpen, onRename, onDelete, ready }: {
  conversations: Conversation[]; activeId: string | null; agents: Agent[]; ready: boolean;
  onNew: () => void; onOpen: (id: string) => void; onRename: (id: string, t: string) => void; onDelete: (c: Conversation) => void;
}) {
  const [q, setQ] = useState("");
  const [renaming, setRenaming] = useState<{ id: string; title: string } | null>(null);
  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    return [...conversations]
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .filter((c) => !term || c.title.toLowerCase().includes(term) || c.messages.some((m) => m.content.toLowerCase().includes(term)));
  }, [conversations, q]);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <Button onClick={onNew} className="w-full"><MessageSquarePlus className="size-4" /> New conversation</Button>
      <label className="relative mt-3 block">
        <span className="sr-only">Search conversations</span>
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-subtle" aria-hidden />
        <input className="input pl-10 text-sm" placeholder="Search conversations" value={q} onChange={(e) => setQ(e.target.value)} />
      </label>
      <p className="mb-2 mt-5 px-1 text-[0.7rem] uppercase tracking-[0.16em] text-subtle">History</p>
      <div className="min-h-0 flex-1 overflow-y-auto pr-1">
        {!ready ? (
          <div className="space-y-2">{[0, 1, 2].map((i) => <div key={i} className="h-12 animate-pulse rounded-xl bg-elevated/50" />)}</div>
        ) : list.length === 0 ? (
          <div className="rounded-xl border border-dashed border-line-strong px-4 py-8 text-center">
            <MessagesSquare className="mx-auto size-5 text-subtle" aria-hidden />
            <p className="mt-2 text-sm text-muted">{q ? "No conversations match." : "No conversations yet."}</p>
          </div>
        ) : (
          <ul className="space-y-1">
            <AnimatePresence initial={false}>
              {list.map((c) => {
                const on = c.id === activeId;
                const a = agents.find((x) => x.id === c.agentId);
                return (
                  <motion.li key={c.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, height: 0 }} className="group relative">
                    {renaming?.id === c.id ? (
                      <input autoFocus aria-label="Rename conversation" className="input text-sm" value={renaming.title}
                        onChange={(e) => setRenaming({ id: c.id, title: e.target.value })}
                        onBlur={() => { if (renaming.title.trim()) onRename(c.id, renaming.title); setRenaming(null); }}
                        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (renaming.title.trim()) onRename(c.id, renaming.title); setRenaming(null); } if (e.key === "Escape") setRenaming(null); }} />
                    ) : (
                      <>
                        <button onClick={() => onOpen(c.id)} aria-current={on ? "true" : undefined}
                          className={cn("w-full rounded-xl px-3 py-2.5 pr-16 text-left transition-colors", on ? "bg-elevated shadow-[inset_0_0_0_1px_var(--color-line-strong)]" : "hover:bg-elevated/60")}>
                          <span className={cn("block truncate text-sm", on ? "text-fg" : "text-muted")}>{c.title}</span>
                          <span className="mt-0.5 block truncate text-xs text-subtle">{a ? a.name : "Assistant"} · {timeAgo(c.updatedAt)}</span>
                        </button>
                        <span className="absolute right-1.5 top-1/2 flex -translate-y-1/2 gap-0.5 opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100">
                          <button onClick={() => setRenaming({ id: c.id, title: c.title })} aria-label={`Rename ${c.title}`} className="rounded-lg p-1.5 text-subtle hover:bg-ink hover:text-fg"><Pencil className="size-3.5" /></button>
                          <button onClick={() => onDelete(c)} aria-label={`Delete ${c.title}`} className="rounded-lg p-1.5 text-subtle hover:bg-ink hover:text-danger"><Trash2 className="size-3.5" /></button>
                        </span>
                      </>
                    )}
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        )}
      </div>
    </div>
  );
}
