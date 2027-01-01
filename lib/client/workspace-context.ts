import type { State } from "@/lib/store";
import { timeAgo } from "@/lib/utils";

const MAX = 15000;
const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n).trimEnd()}…` : s);
const flat = (s: string) => s.replace(/\s+/g, " ").trim();

/**
 * The visitor's own Workspace as plain text for the Assistant: tasks, projects, documents,
 * and recent agent runs. Built in the browser and sent only when "Use my workspace" is on.
 */
export function workspaceContext(s: State): string {
  const projects = new Map(s.projects.map((p) => [p.id, p.name]));
  const agents = new Map(s.agents.map((a) => [a.id, a.name]));
  const open = s.tasks.filter((t) => !t.done);
  const done = s.tasks.filter((t) => t.done);
  const lines: string[] = [];

  lines.push(`Open tasks (${open.length}):`);
  if (!open.length) lines.push("- none");
  for (const t of open.slice(0, 40)) {
    const bits = [t.priority === "high" ? "high priority" : "", t.projectId && projects.get(t.projectId) ? `project: ${projects.get(t.projectId)}` : "", t.source ?? ""].filter(Boolean);
    lines.push(`- ${clip(flat(t.title), 160)}${bits.length ? ` (${bits.join("; ")})` : ""}`);
  }
  if (done.length) { lines.push(`Recently completed tasks (${done.length}):`); for (const t of done.slice(0, 10)) lines.push(`- ${clip(flat(t.title), 120)}`); }

  lines.push("", `Projects (${s.projects.length}):`);
  if (!s.projects.length) lines.push("- none");
  for (const p of s.projects.slice(0, 15)) lines.push(`- ${p.name}${p.description ? `: ${clip(flat(p.description), 160)}` : ""}`);

  lines.push("", `Documents (${s.docs.length}):`);
  if (!s.docs.length) lines.push("- none");
  for (const d of s.docs.slice(0, 10)) lines.push(`- "${clip(flat(d.title), 90)}" (updated ${timeAgo(d.updatedAt)}): ${clip(flat(d.summary?.text || d.content), 700)}`);

  lines.push("", `Recent agent runs (${s.runs.length}):`);
  if (!s.runs.length) lines.push("- none");
  for (const r of s.runs.slice(0, 8)) lines.push(`- ${agents.get(r.agentId) ?? "Agent"} · ${r.status} · ${timeAgo(r.finishedAt)} · task: "${clip(flat(r.input), 140)}" · result: ${clip(flat(r.output), 320)}`);

  let out = lines.join("\n");
  if (out.length > MAX) out = `${out.slice(0, MAX - 20)}\n…(truncated)`;
  return out;
}
