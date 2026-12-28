import type { AgentSpec, AiTurn } from "./ai/types";

const MAX_CHARS = 12000;

export function parseTurns(value: unknown): AiTurn[] | null {
  if (!Array.isArray(value) || value.length === 0 || value.length > 50) return null;
  const turns: AiTurn[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") return null;
    const { role, content } = item as Record<string, unknown>;
    if ((role !== "user" && role !== "assistant") || typeof content !== "string") return null;
    if (!content.trim() || content.length > MAX_CHARS) return null;
    turns.push({ role, content });
  }
  // A context window cut from a long conversation can start with an assistant reply: drop those
  while (turns.length && turns[0].role !== "user") turns.shift();
  if (!turns.length || turns[turns.length - 1].role !== "user") return null;
  // Keep the most recent turns within a total budget so long chats stay fast and within limits
  let total = 0, start = turns.length;
  while (start > 0 && total + turns[start - 1].content.length <= 40000) total += turns[--start].content.length;
  const window = turns.slice(start);
  while (window.length > 1 && window[0].role !== "user") window.shift();
  return window.length ? window : null;
}

export function parseText(value: unknown, max = MAX_CHARS): string | null {
  if (typeof value !== "string") return null;
  const v = value.trim();
  return v && v.length <= max ? v : null;
}

export function parseAgent(value: unknown): AgentSpec | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  const name = parseText(v.name, 40);
  const category = parseText(v.category, 40);
  const instructions = parseText(v.instructions, 4000);
  const capabilities = Array.isArray(v.capabilities) ? v.capabilities.filter((c): c is string => typeof c === "string").slice(0, 8) : [];
  const workflow = Array.isArray(v.workflow) ? v.workflow.filter((c): c is string => typeof c === "string" && c.trim().length > 0).map((c) => c.trim().slice(0, 80)).slice(0, 8) : [];
  if (!name || !category || !instructions) return null;
  return { name, category, instructions, capabilities, workflow };
}
