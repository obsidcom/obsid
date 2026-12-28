export type AgentStatus = "active" | "paused" | "draft";
export type AgentCategory = "Assistant" | "Research" | "Automation" | "Finance" | "Developer";

export interface Agent {
  id: string;
  name: string;
  category: AgentCategory;
  summary: string;
  instructions: string;
  capabilities: string[];
  /** Ordered workflow steps shown in the visual workflow editor and followed during runs. */
  workflow?: string[];
  status: AgentStatus;
  createdAt: string;
  builtIn?: boolean;
}

export interface AgentRun {
  id: string;
  agentId: string;
  input: string;
  output: string;
  /** simulated = template output, no AI model ran; live = a real AI provider responded */
  mode: "simulated" | "live";
  status: "completed" | "failed" | "cancelled";
  startedAt: string;
  finishedAt: string;
  /** Workspace task this run worked on, if any */
  taskId?: string;
  /** true when live Finnhub data was part of the run's context */
  usedMarketData?: boolean;
}

/** Capability suggestions offered in the agent builder, per category. */
export const capabilitySuggestions: Record<AgentCategory, string[]> = {
  Assistant: ["Question answering", "Drafting & rewriting", "Context-aware follow-ups", "Tone adjustment", "Brainstorming"],
  Research: ["Summarisation", "Structured notes", "Question discovery", "Source comparison", "Key terms"],
  Automation: ["Task decomposition", "Workflow design", "Checkpoints", "Hand-offs", "Scheduling plans"],
  Finance: ["Concept explanations", "Risk awareness", "Allocation review", "Glossary", "Scenario thinking"],
  Developer: ["API design", "TypeScript types", "Integration review", "Error handling", "Data modelling"],
};

export const workflowTemplates: Record<AgentCategory, string[]> = {
  Assistant: ["Understand the request", "Ask for missing details", "Respond clearly"],
  Research: ["Read the source", "Extract key points", "Raise open questions", "Suggest next steps"],
  Automation: ["Clarify the goal", "Break into steps", "Add checkpoints", "Hand off to workspace"],
  Finance: ["Identify the concept", "Explain plainly", "Highlight risks", "Add educational note"],
  Developer: ["Define the data shape", "Draft endpoints", "Write types", "Cover errors"],
};

export const agentCategories: AgentCategory[] = ["Assistant", "Research", "Automation", "Finance", "Developer"];

const now = () => new Date().toISOString();

export const seedAgents: Agent[] = [
  {
    id: "atlas",
    name: "Atlas",
    category: "Assistant",
    summary: "A general assistant that answers questions, drafts text, and keeps context across a conversation.",
    instructions:
      "You are Atlas, a calm and precise assistant inside the OBSID ecosystem. Answer clearly and briefly. Ask for missing details when a request is ambiguous.",
    capabilities: ["Question answering", "Drafting & rewriting", "Context-aware follow-ups"],
    workflow: ["Understand the request", "Ask for missing details", "Respond clearly"],
    status: "active",
    createdAt: now(),
    builtIn: true,
  },
  {
    id: "lumen",
    name: "Lumen",
    category: "Research",
    summary: "Turns long material into structured notes: key points, open questions, and next steps.",
    instructions:
      "You are Lumen, a research agent. Given text or a topic, return: 1) a short summary, 2) key points as bullets, 3) open questions, 4) suggested next steps. Never invent sources.",
    capabilities: ["Summarisation", "Structured notes", "Question discovery"],
    workflow: ["Read the source", "Extract key points", "Raise open questions", "Suggest next steps"],
    status: "active",
    createdAt: now(),
    builtIn: true,
  },
  {
    id: "relay",
    name: "Relay",
    category: "Automation",
    summary: "Breaks a goal into an ordered workflow with clear owners, inputs, and checkpoints.",
    instructions:
      "You are Relay, a workflow planner. Convert the user's goal into a numbered workflow. For each step give: action, input, output, and a checkpoint. Keep it practical.",
    capabilities: ["Task decomposition", "Workflow design", "Checkpoints"],
    workflow: ["Clarify the goal", "Break into steps", "Add checkpoints", "Hand off to workspace"],
    status: "active",
    createdAt: now(),
    builtIn: true,
  },
  {
    id: "ledger",
    name: "Ledger",
    category: "Finance",
    summary: "Explains financial concepts and reviews a described allocation for balance and risk. Educational only.",
    instructions:
      "You are Ledger, an educational finance agent. Explain concepts plainly, describe risks and trade-offs, and never give personalised investment advice or price predictions. Always remind the user to consult a licensed professional for decisions.",
    capabilities: ["Concept explanations", "Risk awareness", "Allocation review"],
    workflow: ["Identify the concept", "Explain plainly", "Highlight risks", "Add educational note"],
    status: "paused",
    createdAt: now(),
    builtIn: true,
  },
  {
    id: "forge",
    name: "Forge",
    category: "Developer",
    summary: "Helps developers design integrations: endpoints, data shapes, and error handling.",
    instructions:
      "You are Forge, a developer integration agent. Propose clean API designs with TypeScript types, request/response examples, and error handling. Be concise and correct.",
    capabilities: ["API design", "TypeScript types", "Integration review"],
    workflow: ["Define the data shape", "Draft endpoints", "Write types", "Cover errors"],
    status: "draft",
    createdAt: now(),
    builtIn: true,
  },
];
