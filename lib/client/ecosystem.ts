"use client";
/**
 * Small helpers that move work between OBSID modules on the client:
 * AI output → Workspace tasks or documents, and Workspace tasks → Assistant or agents.
 */
import type { Doc, State, Task } from "@/lib/store";
import { uid } from "@/lib/utils";

const clean = (s: string) =>
  s.replace(/\*\*|__|`/g, "").replace(/\[(.+?)\]\(.+?\)/g, "$1").replace(/\s+/g, " ").trim();

/**
 * Action items from an AI answer. Prefers a "Next steps" section; otherwise uses the last
 * list in the text. Returns at most 8 short, de-duplicated lines.
 */
export function extractActions(markdown: string): string[] {
  const lines = markdown.split("\n");
  const item = /^\s*(?:[-*•]|\d+[.)])\s+(.+)$/;
  let start = lines.findIndex((l) => /^\s*(?:#{1,6}\s*)?(?:\*\*)?\s*(next steps?|action items?|langkah selanjutnya)\b/i.test(l));
  let picked: string[] = [];
  if (start >= 0) {
    for (let i = start + 1; i < lines.length; i++) {
      const m = lines[i].match(item);
      if (m) picked.push(m[1]);
      else if (picked.length && lines[i].trim() && !/^\s{2,}/.test(lines[i])) break;
    }
  }
  if (!picked.length) {
    // fall back to the last contiguous list in the answer
    let block: string[] = [];
    for (const l of lines) {
      const m = l.match(item);
      if (m) block.push(m[1]);
      else if (l.trim()) { if (block.length) picked = block; block = []; }
    }
    if (block.length) picked = block;
    start = -1;
  }
  const seen = new Set<string>();
  return picked
    .map((p) => clean(p).replace(/[:.]$/, ""))
    .filter((p) => p.length >= 3 && !seen.has(p.toLowerCase()) && seen.add(p.toLowerCase()))
    .map((p) => (p.length > 140 ? `${p.slice(0, 137).trimEnd()}…` : p))
    .slice(0, 8);
}

/** Add tasks to the Workspace, skipping titles that already exist as open tasks. */
export function addTasks(s: State, titles: string[], source: string, projectId?: string): { state: State; added: number } {
  const open = new Set(s.tasks.filter((t) => !t.done).map((t) => t.title.toLowerCase()));
  const now = new Date().toISOString();
  const fresh: Task[] = titles
    .filter((t) => !open.has(t.toLowerCase()))
    .map((title) => ({ id: uid("tsk"), title, done: false, priority: "normal", projectId, createdAt: now, source }));
  return { state: { ...s, tasks: [...fresh, ...s.tasks] }, added: fresh.length };
}

/** Save AI output as a Workspace document. */
export function addDoc(s: State, title: string, content: string, source: string): { state: State; doc: Doc } {
  const doc: Doc = { id: uid("doc"), title: clean(title).slice(0, 80) || "Untitled document", content, updatedAt: new Date().toISOString(), source };
  return { state: { ...s, docs: [doc, ...s.docs] }, doc };
}

/** A prompt for the Assistant about a Workspace task, including its project for context. */
export function taskPrompt(task: Task, projectName?: string) {
  return `Help me with this task${projectName ? ` from the project "${projectName}"` : ""}: ${task.title}`;
}
