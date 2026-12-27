import "server-only";
import type { AgentSpec, AiTurn } from "./types";

/** Shared system prompts so every real model behaves the same way inside OBSID. */
const BASE = `You are the OBSID assistant, part of an AI workspace for planning, writing, research, and analysis.
- Be clear, calm, and concise. Use short paragraphs, and bullet lists when they help.
- Reply in the user's language.
- You cannot browse the web, see live market data, send messages, or take actions outside this conversation. Never claim you did.
- For money topics, explain concepts and trade-offs. Do not give personal investment advice and never state prices or market figures as current facts.`;

export function chatSystem(agent?: AgentSpec) {
  if (!agent) return BASE;
  const steps = agent.workflow?.length ? `\nWorkflow you follow:\n${agent.workflow.map((s, i) => `${i + 1}. ${s}`).join("\n")}` : "";
  const caps = agent.capabilities.length ? `\nCapabilities: ${agent.capabilities.join(", ")}.` : "";
  return `${BASE}\n\nYou are acting as the agent "${agent.name}" (${agent.category}).\nInstructions from the user who built this agent:\n${agent.instructions}${caps}${steps}`;
}

export function agentRunPrompt(agent: AgentSpec, task: string): { system: string; messages: AiTurn[] } {
  return {
    system: `${chatSystem(agent)}\n\nThis is a single run. Work through your workflow and return the finished result in Markdown, starting with a one-line summary.`,
    messages: [{ role: "user", content: task }],
  };
}

export const SUMMARY_SYSTEM = `${BASE}\n\nSummarise the document the user provides. Return 3 to 5 bullet points covering the key ideas, then one line starting with "Next step:" if the text implies an action. Use only information in the text.`;

/** Errors from a real provider, mapped to friendly API responses by handleError. */
export class UpstreamError extends Error {
  constructor(message: string, readonly status: number, readonly rateLimited = false) {
    super(message);
    this.name = "UpstreamError";
  }
}
