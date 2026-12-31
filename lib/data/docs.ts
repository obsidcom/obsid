export interface DocSection { id: string; title: string; body: { type: "p" | "code" | "list"; content: string | string[] }[] }

export const docSections: DocSection[] = [
  {
    id: "overview",
    title: "Overview",
    body: [
      { type: "p", content: "OBSID is built with Next.js (App Router), React, TypeScript, Tailwind CSS, Framer Motion, and Lucide icons. The public site lives under app/(site), the dashboard under app/dashboard, and server routes under app/api." },
      { type: "p", content: "AI features run on the provider selected with OBSID_AI_PROVIDER (currently Google Gemini). Without a configured provider, a simulated provider answers instead; its template-based responses are always labelled “Simulated” and are never presented as real AI execution." },
    ],
  },
  {
    id: "getting-started",
    title: "Getting started",
    body: [
      { type: "code", content: "npm install\nnpm run dev        # http://localhost:3000\nnpm run build && npm start" },
      { type: "p", content: "No environment variables are required: without them each service uses its labelled fallback. .env.example lists every setting: the AI provider and key, Finnhub, Upstash, and Supabase." },
    ],
  },
  {
    id: "architecture",
    title: "Architecture",
    body: [
      { type: "p", content: "A request flows: Interface → Client adapter → API route → Service layer → Provider. Everything from the API route onward runs on the server, which is where secrets will live." },
      { type: "list", content: [
        "app/(site), app/(auth), app/dashboard: pages and layouts.",
        "components/: reusable UI (ui/), site sections (site/), dashboard views (dashboard/).",
        "lib/client/: browser adapters. http.ts (typed fetch + ApiError), ai.ts (aiClient, systemClient), auth.ts (AuthAdapter), storage.ts (DataAdapter).",
        "app/api/: route handlers that validate input and return { data } or { error: { code, message } }.",
        "lib/services/: server service layer. ai/ (provider contract, registry, simulated provider), auth.ts, db.ts, integrations.ts.",
        "lib/store.tsx: app state, persisted through the active DataAdapter.",
      ] },
    ],
  },
  {
    id: "adapters",
    title: "Service adapters",
    body: [
      { type: "p", content: "Each service has an interface, a live implementation, and a labelled fallback. The UI only depends on the interfaces, so real services can be connected without rebuilding the frontend." },
      { type: "list", content: [
        "AI: AiProvider (lib/services/ai/types.ts) with chat, runAgent, summarize, and streaming chatStream and runAgentStream. In use: Gemini, with simulated as the labelled fallback. To connect another model, add lib/services/ai/<name>-provider.ts, register it in lib/services/ai/index.ts, and set OBSID_AI_PROVIDER=<name> on the server. Read its key from process.env inside the provider only.",
        "Authentication: AuthAdapter (lib/client/auth.ts) with signIn, signUp, signOut, updatePassword. In use: Supabase Auth when NEXT_PUBLIC_SUPABASE_URL and the publishable key are set (optional; without an account the workspace stays in the browser).",
        "Data: DataAdapter (lib/client/storage.ts) with load, save, clear. In use: localStorage, synced to the Supabase user_state table (Row Level Security) for signed-in users.",
        "Market data: lib/services/market.ts calls Finnhub (quote, market status, metrics, profile, search) with server-side caching. Rate limits: Upstash Redis, with an in-memory fallback.",
        "Status: GET /api/system/status reports which implementation backs each service. The dashboard uses it to show Live or Fallback labels.",
      ] },
    ],
  },
  {
    id: "api",
    title: "API routes",
    body: [
      { type: "list", content: [
        "GET /api/system/status: { data: { ai, auth, data, integrations } }, each with provider, label, live.",
        "POST /api/chat: { messages: {role, content}[], agent? }. Returns { data: { mode, provider, text } }.",
        "POST /api/agents/run: { agent: { name, category, instructions, capabilities }, task }. Runs an agent once.",
        "POST /api/summarize: { text }. Summarises a workspace document.",
        "GET /api/ai/status: AI provider status only.",
      ] },
      { type: "p", content: "mode is \"simulated\" or \"live\". Errors use { error: { code, message } } with codes invalid_input, not_configured, rate_limited, upstream_error, internal. The client adds network and timeout." },
    ],
  },
  {
    id: "states",
    title: "Loading, error, empty and fallback states",
    body: [
      { type: "list", content: [
        "Loading: skeletons while stored data loads, plus progress text during assistant replies and agent runs.",
        "Error: inline alerts with Retry for failed requests; network loss and timeouts get their own messages.",
        "Empty: every list (agents, runs, tasks, projects, workflows, documents, holdings, search results) has an empty state with a next action.",
        "Fallback: if no AI provider is configured, replies, runs, and summaries carry a “Simulated” badge and a notice. Live output is labelled “Live”.",
      ] },
    ],
  },
  {
    id: "agents",
    title: "Agent execution",
    body: [
      { type: "p", content: "An agent has a name, category, instructions, and capabilities. A run sends the agent spec and your task to POST /api/agents/run. The reply streams back as it is written and is saved to the execution history with its mode. With Gemini configured, every run is a real model call." },
      { type: "p", content: "Only if no AI provider is configured does OBSID fall back to simulated mode: output is a template for the agent's category: notes for Research, workflow steps for Automation, educational notes for Finance, and an integration sketch for Developer. Every run is labelled “Simulated”. Paused and draft agents can't be run, and runs in progress can be cancelled." },
    ],
  },
  {
    id: "security",
    title: "Security",
    body: [
      { type: "list", content: [
        "No secrets in frontend code: nothing uses a NEXT_PUBLIC_ secret, and provider modules import \"server-only\".",
        "All API input is validated on the server, with length limits.",
        "Sessions, when added, belong in HTTP-only cookies, not localStorage.",
      ] },
    ],
  },
  {
    id: "status",
    title: "Feature status",
    body: [
      { type: "list", content: [
        "Working: all pages, navigation, search, filters, FAQ, modals, toasts; dashboard navigation; assistant conversations (create, rename, search, delete, per-agent chat); agent builder with visual workflow editor; agents (create, edit, select, pause, live streamed runs, execution timeline); workspace tasks (create, edit, prioritise, complete, delete), projects, workflows, documents; finance portfolio from your own entries and live Finnhub markets; settings.",
        "Live: Assistant replies, agent runs, and document summaries through Google Gemini (streamed); market quotes, status, and metrics through Finnhub; rate limits through Upstash.",
        "Data: your workspace is stored in this browser, with optional Supabase sync. Community: X and GitHub are live; Discord and Telegram are not open yet.",
      ] },
    ],
  },
];
