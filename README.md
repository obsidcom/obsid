# OBSID

**Intelligence Without Limits.** An AI ecosystem website and dashboard built with Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS 4, Framer Motion and Lucide.

## Run

```bash
npm install
npm run dev                  # http://localhost:3000
npm run build && npm start   # production
```

## What's live and what's a demo

| Area | Status |
|---|---|
| All site pages, navigation, filters, search, FAQ, modals, toasts | Working |
| Dashboard: tasks, projects, workflows, documents, agents (create/edit/run/pause/delete), settings, form validation | Working (data stored in this browser) |
| AI Assistant, agent runs, document summaries | **Simulated**: template responses from the simulated provider, always labelled. No external AI service is connected in this phase |
| Authentication | Demo: local profile only, passwords are never stored |
| Database | Demo: `localStorage` (contract in `lib/services/db.ts`) |
| Finance | No market data. Entries come from the user or a labelled sample, and insights are rule-based |
| Community links, external integrations | Placeholders, labelled "coming soon" / "not available yet" |

## Structure

```
app/(site)        marketing pages
app/(auth)        sign-in / sign-up
app/dashboard     overview, assistant, agents, workspace, finance, settings
app/api           server routes: system/status, ai/status, chat, agents/run, summarize
lib/client        browser adapters: http, ai, auth, storage
lib/services      server service layer: ai/ (provider contract + registry + simulated provider), auth, db, integrations
lib/store.tsx     app state, persisted via the active DataAdapter
components        ui/, site/, dashboard/, auth/
```

## Connecting real services later

Every service sits behind an interface, so the frontend does not change:

- **AI:** implement `AiProvider` in `lib/services/ai/<name>-provider.ts`, register it in `lib/services/ai/index.ts`, and set `OBSID_AI_PROVIDER=<name>` on the server.
- **Auth:** implement `AuthService` behind `app/api/auth/*` with HTTP-only cookies, then swap the client `AuthAdapter`.
- **Data:** implement `Repository<T>` in route handlers, then swap the client `DataAdapter`.

Secrets are read only in server modules (`server-only`). Nothing uses a `NEXT_PUBLIC_` secret. Full details are in /docs → Service adapters.
