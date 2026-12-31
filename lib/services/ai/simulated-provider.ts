import "server-only";
import { assetClasses, faqs } from "@/lib/data/content";
import type { AgentSpec, AiProvider, AiResult, AiTurn } from "./types";

/**
 * Simulated provider: rule- and template-based responses, no AI model involved.
 * It exists so every AI surface can be built and tested end-to-end before a real
 * provider is connected. Its output is always returned with mode "simulated" and the UI
 * labels it accordingly. It never claims to have reasoned, searched, or executed anything.
 */

const ID = "simulated";
const wait = (min = 450, max = 1100) => new Promise((r) => setTimeout(r, min + Math.random() * (max - min)));
/** Emit text in small word groups, like a model writing, stopping early if aborted. */
async function replay(text: string, onDelta: (t: string) => void, signal?: AbortSignal) {
  const parts = text.match(/\S+\s*/g) ?? [text];
  for (let i = 0; i < parts.length; i += 3) {
    if (signal?.aborted) return;
    onDelta(parts.slice(i, i + 3).join(""));
    await new Promise((r) => setTimeout(r, 28));
  }
}

const result = (text: string): AiResult => ({ mode: "simulated", provider: ID, text: text.trim() });

const STOP = new Set("a an the and or but of to in on for with about into from by is are be can could should would i me my we our you your it this that please help how what why when do does make give tell show explain draft write create plan prepare".split(" "));

function topicOf(text: string, max = 7) {
  const words = text.replace(/[^\p{L}\p{N}\s-]/gu, " ").split(/\s+/).filter(Boolean);
  const kept = words.filter((w) => !STOP.has(w.toLowerCase()));
  const t = (kept.length ? kept : words).slice(0, max).join(" ");
  return t || "your request";
}

function sentences(text: string) {
  return (text.replace(/\s+/g, " ").match(/[^.!?]+[.!?]+|[^.!?]+$/g) ?? []).map((s) => s.trim()).filter((s) => s.length > 2);
}

/** Frequency-scored extractive summary: picks existing sentences, never invents content. */
function extractive(text: string, count = 3) {
  const sents = sentences(text);
  if (sents.length <= count) return { picked: sents, terms: [] as string[] };
  const freq = new Map<string, number>();
  for (const w of text.toLowerCase().match(/\p{L}{4,}/gu) ?? []) if (!STOP.has(w)) freq.set(w, (freq.get(w) ?? 0) + 1);
  const scored = sents.map((s, i) => {
    const ws = s.toLowerCase().match(/\p{L}{4,}/gu) ?? [];
    const score = ws.reduce((a, w) => a + (freq.get(w) ?? 0), 0) / Math.max(4, ws.length);
    return { s, i, score };
  });
  const picked = [...scored].sort((a, b) => b.score - a.score).slice(0, count).sort((a, b) => a.i - b.i).map((x) => x.s);
  const terms = [...freq.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([w]) => w);
  return { picked, terms };
}

function findAsset(text: string) {
  const t = text.toLowerCase();
  const map: [RegExp, string][] = [[/bond/, "bonds"], [/equit|stock|share/, "equities"], [/cash|saving/, "cash"], [/real estate|property/, "real-estate"], [/commodit|gold|oil/, "commodities"], [/digital asset/, "digital"]];
  const keys = map.filter(([re]) => re.test(t)).map(([, k]) => k);
  return assetClasses.filter((a) => keys.includes(a.key));
}

function findFaq(text: string) {
  const words = new Set((text.toLowerCase().match(/\p{L}{3,}/gu) ?? []).filter((w) => !STOP.has(w)));
  let best: { score: number; a: string } | null = null;
  for (const f of faqs) {
    const score = (f.q.toLowerCase().match(/\p{L}{3,}/gu) ?? []).filter((w) => words.has(w)).length;
    if (score > (best?.score ?? 0)) best = { score, a: f.a };
  }
  return best && best.score >= 1 ? best.a : null;
}

const EDU = "This is general educational information, not personalised financial advice.";

function chatReply(last: string, agent?: AgentSpec): string {
  const t = last.toLowerCase();
  const topic = topicOf(last);

  if (/^(hi|hello|hey|halo|hai|good (morning|afternoon|evening))\b/.test(t)) {
    return `Hello${agent ? `, I'm ${agent.name}` : ""}. This assistant is running in simulated mode, so replies come from templates rather than an AI model.\n\nThings you can try:\n• Ask what OBSID, agents, or the ecosystem are\n• Ask about an asset class, such as bonds or equities\n• Ask for a plan or checklist for something\n• Ask for a draft message`;
  }

  const assets = findAsset(last);
  if (assets.length && (agent?.category === "Finance" || /(what|explain|difference|risk|compare|vs|versus|about)/.test(t))) {
    const body = assets.map((a) => `${a.name} (risk: ${a.risk.toLowerCase()})\n${a.description}\nThings to consider: ${a.considerations.join(", ").toLowerCase()}.`).join("\n\n");
    return `${body}\n\n${EDU}`;
  }

  if (/obsid|ecosystem|agent|network|platform|developer|available|join/.test(t)) {
    const a = findFaq(last);
    if (a) return a;
  }

  if (/(plan|checklist|steps|prepare|organi[sz]e|launch|roadmap)/.test(t)) {
    return `Here is a starting checklist template for “${topic}”:\n\n1. Define the outcome and how you'll know it's done\n2. List the people, inputs, and tools involved\n3. Break the work into small tasks with owners\n4. Set checkpoints to review progress\n5. Note risks and what you'll do if they happen\n6. Review and capture lessons afterwards\n\nThis is a generic template. A connected AI model would tailor it to your situation.`;
  }

  if (/(draft|write|email|message|reply|letter|announce)/.test(t)) {
    return `Here is a draft structure for “${topic}”:\n\nHi [Name],\n\n[One sentence on why you're writing.]\n\n[The key point or request, stated plainly.]\n\n[Any detail or next step they need.]\n\nThanks,\n[Your name]\n\nThe bracketed parts are placeholders. In simulated mode the assistant can't write original text.`;
  }

  return `I received your message about “${topic}”.\n\nIn simulated mode I can only answer from built-in templates: questions about OBSID, asset-class basics, checklists, and draft outlines. Once an AI provider is connected, the same conversation will get a real model response, with no change to this screen.`;
}

function agentOutput(agent: AgentSpec, task: string): string {
  const topic = topicOf(task);
  const steps = agent.workflow?.length ? `Workflow followed (simulated)\n${agent.workflow.map((s, i) => `${i + 1}. ${s}`).join("\n")}\n\n` : "";
  const head = `Simulated run of ${agent.name}: template output, no AI model was executed.\n\n${steps}`;
  switch (agent.category) {
    case "Research": {
      const { picked, terms } = extractive(task, 2);
      const summary = task.length > 160 && picked.length ? picked.join(" ") : `A short request about “${topic}”. Provide longer source text for a fuller extractive summary.`;
      return head + `Summary\n${summary}\n\nKey terms\n${(terms.length ? terms : topic.split(" ").slice(0, 3)).map((x) => `• ${x}`).join("\n")}\n\nOpen questions\n• What decision should this research support?\n• Which sources are trusted for “${topic}”?\n\nNext steps\n• Gather source material\n• Re-run with the full text`;
    }
    case "Automation":
      return head + `Workflow for “${topic}”\n\n1. Define the outcome. Checkpoint: outcome agreed\n2. Collect inputs. Checkpoint: inputs complete\n3. Break into tasks with owners. Checkpoint: tasks assigned\n4. Execute and track. Checkpoint: progress reviewed\n5. Review results. Checkpoint: lessons captured\n\nTip: Workspace → Workflows can turn steps like these into tasks.`;
    case "Finance": {
      const assets = findAsset(task);
      const body = assets.length
        ? assets.map((a) => `${a.name}: ${a.description}`).join("\n\n")
        : "Key ideas to consider: diversification across asset classes, your time horizon, liquidity needs, and how much short-term movement you're comfortable with.";
      return head + `${body}\n\n${EDU}`;
    }
    case "Developer": {
      const words = topic.split(" ").filter((w) => /^[\p{L}\p{N}]+$/u.test(w)).slice(0, 3);
      const pascal = words.map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase()).join("") || "Resource";
      const kebab = words.map((w) => w.toLowerCase()).join("-") || "resource";
      return head + `Integration sketch for “${topic}”\n\nPOST /api/${kebab}\n\ninterface ${pascal}Request {\n  // fields for the request\n}\n\ninterface ${pascal}Response {\n  id: string;\n  createdAt: string;\n}\n\nErrors: 400 invalid input · 401 not signed in · 500 unexpected\n\nThis is a template skeleton; field names need to be filled in.`;
    }
    default:
      return head + chatReply(task, agent);
  }
}

export const simulatedProvider: AiProvider = {
  id: ID,
  label: "Simulated (no AI model)",
  live: false,

  async chat({ messages, agent }) {
    await wait();
    const last = [...messages].reverse().find((m: AiTurn) => m.role === "user")?.content ?? "";
    return result(chatReply(last, agent));
  },

  async runAgent({ agent, task }) {
    await wait(900, 1700);
    return result(agentOutput(agent, task));
  },

  // Streaming in simulated mode replays the template reply word by word; it is still labelled "Simulated"
  async chatStream({ messages, agent, onDelta, signal }) {
    const r = await this.chat({ messages, agent });
    await replay(r.text, onDelta, signal);
    return r;
  },

  async runAgentStream({ agent, task, onDelta, signal }) {
    const r = await this.runAgent({ agent, task });
    await replay(r.text, onDelta, signal);
    return r;
  },

  async summarize({ text }) {
    await wait(500, 900);
    const { picked, terms } = extractive(text, 3);
    const lines = picked.length ? picked.join(" ") : text.slice(0, 280);
    return result(`${lines}${terms.length ? `\n\nKey terms: ${terms.join(", ")}` : ""}`);
  },
};
