<div align="center">

<img src="docs/banner.svg" alt="OBSID — Intelligence Without Boundaries" width="100%" />

# OBSID

**An interconnected intelligence network where systems, ideas, and intelligence evolve together.**

An AI workspace (assistant, agent studio, workspace, and finance intelligence) wrapped in a cinematic, monochrome black-and-white web experience.

[![CI](https://github.com/obsidcom/obsid/actions/workflows/ci.yml/badge.svg)](https://github.com/obsidcom/obsid/actions/workflows/ci.yml)
![Next.js](https://img.shields.io/badge/Next.js-15-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8?logo=tailwindcss&logoColor=white)
![Status](https://img.shields.io/badge/status-active_development-f5f5f5)
[![X](https://img.shields.io/badge/@obsidrun-000000?logo=x&logoColor=white)](https://x.com/obsidrun)
[![$OBSID](https://img.shields.io/badge/$OBSID-X_Layer-000000)](https://xeno.cash/token/0xdc5fe78e9c73cf8f6bea0c8314e0860c4fc94baa)

[**obsid.run**](https://obsid.run) · [X @obsidrun](https://x.com/obsidrun) · [$OBSID](#-obsid-token) · [Features](#-features) · [Quick start](#-quick-start) · [Configuration](#-configuration) · [Architecture](#-architecture) · [API](#-api-reference) · [Contributing](#-contributing)

</div>

---

## Table of contents

- [About](#-about)
- [$OBSID token](#-obsid-token)
- [Features](#-features)
- [Tech stack](#-tech-stack)
- [Quick start](#-quick-start)
- [Configuration](#-configuration)
- [External services](#-external-services)
- [Architecture](#-architecture)
- [Project structure](#-project-structure)
- [API reference](#-api-reference)
- [Rate limits](#-rate-limits)
- [Security model](#-security-model)
- [Data and privacy](#-data-and-privacy)
- [Design system](#-design-system)
- [Accessibility and performance](#-accessibility-and-performance)
- [Scripts](#-scripts)
- [Deployment](#-deployment)
- [Testing and quality](#-testing-and-quality)
- [Contributing](#-contributing)
- [FAQ](#-faq)
- [License](#-license)

---

## ✦ About

OBSID is a single product made of connected parts:

| Part | What it does |
|---|---|
| **AI Assistant** | Multi-conversation chat with history, search, suggested prompts and follow-ups. It can answer as any agent you build. |
| **Agent Studio** | Build agents in four steps: identity, instructions, capabilities, and a visual workflow. Run them, pause them, and review their execution history. |
| **Workspace** | Tasks, projects, workflows, and documents, with AI summaries of your notes. |
| **Finance Intelligence** | Portfolio allocation and risk insights, an asset-class explorer, and a live market watchlist. Educational only, not financial advice. |
| **Ecosystem** | An interactive map that ties every service together and opens the page behind each node. |

The public site tells the story in eight cinematic "worlds" (Hero, Intelligence, Network, Neural Core, Ecosystem, Data Flow, Applications, and Final). Each one has its own real-time canvas scene.

### Principles

- **Honest by default.** Every response, number, and feature says where it comes from. Simulated output is labelled "Simulated". Sample data is labelled "Sample". Market quotes show the time of their last trade. Nothing pretends to be more live than it is.
- **Server-side secrets.** API keys are read only in server modules and never reach the browser.
- **Graceful degradation.** Every external service is optional. If a key is missing, that feature falls back to a clearly labelled demo mode and the app keeps working.
- **Less numbers, more intelligence.** The interface stays calm and readable, with fewer dashboards and clearer explanations.

---

## ✦ $OBSID token

$OBSID is the community token of OBSID, live on **X Layer** and launched on **[Xeno](https://xeno.cash/token/0xdc5fe78e9c73cf8f6bea0c8314e0860c4fc94baa)**.

| | |
|---|---|
| **Ticker** | $OBSID |
| **Chain** | X Layer |
| **Contract address** | `0xdc5fe78e9c73cf8f6bea0c8314e0860c4fc94baa` |
| **Launchpad** | [xeno.cash/token/0xdc5f…4baa](https://xeno.cash/token/0xdc5fe78e9c73cf8f6bea0c8314e0860c4fc94baa) |

Always check the contract address before you trade. The official address is the one above, also shown on [obsid.run](https://obsid.run) and posted by [@obsidrun](https://x.com/obsidrun). $OBSID is not required to use OBSID. Nothing here is financial advice, and crypto assets can lose all of their value.

---

## ✦ Features

<details open>
<summary><b>Public site</b></summary>

- Cinematic landing page with 12 hand-written canvas scenes: DNA helix, neural network, brain, orbits, data streams, modules, crystal core, and more
- Pointer parallax, scroll parallax, and soft edge masks so sections blend into one continuous journey
- Scenes pause when off-screen or when the tab is hidden, and render a still frame for `prefers-reduced-motion`
- Pages: Intelligence, Agents, Finance, Infrastructure, Ecosystem, Insights (editorial articles), Docs, About, Privacy, Terms
- SEO: metadata, Open Graph image, sitemap, and robots

</details>

<details open>
<summary><b>Dashboard</b></summary>

- **Overview**: greeting, activity feed, system status, and a **Daily brief**: one click streams a short brief of your open tasks, live watchlist quotes (Finnhub), and recent agent runs, built only from your own data; save it as a document or turn its next steps into tasks, and optionally have it written automatically each day
- **Agent teams**: up to three agents work on one job in order, each building on the previous agent's result, streamed live step by step
- **Share links**: publish any answer, agent result, or brief as a read-only page (`/s/…`, not indexed, kept for 90 days)
- **Assistant**: conversations sidebar (rename, delete, search), answers streamed live as they are written, Markdown rendering, copy, save to Workspace, create tasks from next steps, suggested follow-ups, an agent picker, and `?agent=` / `?new=1` deep links
- **Agent Studio**: four-step builder, visual workflow editor (add, edit, reorder, remove steps), detail view with Run / History / Config tabs, and an execution timeline
- **Workspace**: tasks (priority, inline edit, projects), workflows, and documents with AI summaries
- **Finance**: portfolio entries, allocation bar, rule-based insights, a live **Markets** watchlist with symbol search, asset discovery, and risk education
- **Settings**: profile, appearance (glow, reduced motion), notifications, data reset, and a live **System** panel

</details>

<details open>
<summary><b>Platform</b></summary>

- Pluggable AI provider registry (`simulated`, `gemini`) with automatic fallback models
- Market data with server-side caching
- Per-visitor rate limiting backed by Redis, with an in-memory fallback
- Optional accounts with cloud sync of the whole workspace, protected by Row Level Security
- Consistent API envelope (`{ data }` / `{ error: { code, message } }`) and friendly error states everywhere

</details>

---

## ✦ Tech stack

| Layer | Choice |
|---|---|
| Framework | [Next.js 15](https://nextjs.org) (App Router, Route Handlers, Middleware) |
| UI | React 19, TypeScript 5 (strict), Tailwind CSS 4 (`@theme` tokens), Framer Motion, Lucide icons |
| Graphics | Canvas 2D with a custom scene engine (`components/site/cinematic-scene.tsx`) |
| AI | Google Gemini REST API (server-side), plus a built-in simulated provider |
| Market data | Finnhub |
| Rate limiting | Upstash Redis + `@upstash/ratelimit` |
| Accounts and sync (optional) | Supabase Auth + Postgres (`@supabase/ssr`) |
| Tooling | npm, `tsc --noEmit`, GitHub Actions CI |

---

## ✦ Quick start

**Requirements:** Node.js 20 or newer (developed on Node 24) and npm.

```bash
git clone https://github.com/obsidcom/obsid.git
cd obsid
npm install
cp .env.example .env.local   # optional: add keys to enable live services
npm run dev                  # http://localhost:3000
```

With no keys at all, the app runs fully in **demo mode**: simulated AI, browser storage, and no market data. Every demo surface is labelled. Add keys one at a time to switch features to live.

Production build:

```bash
npm run build
npm start            # or: npx next start -p 3123
```

---

## ✦ Configuration

Copy `.env.example` to `.env.local`. **Never commit `.env.local`.** It is already git-ignored.

| Variable | Scope | Required | Description |
|---|---|---|---|
| `OBSID_AI_PROVIDER` | server | no | `simulated` (default) or `gemini`. Falls back to `simulated` if the chosen provider has no key. |
| `GEMINI_API_KEY` | server · **secret** | for live AI | Key from [Google AI Studio](https://aistudio.google.com/app/apikey). |
| `GEMINI_MODEL` | server | no | Main model, default `gemini-3.5-flash-lite`. Busy or retired models fall back automatically. |
| `FINNHUB_API_KEY` | server · **secret** | for Markets | Key from [finnhub.io](https://finnhub.io/dashboard). |
| `UPSTASH_REDIS_REST_URL` | server · **secret** | recommended | Upstash Redis REST URL for rate limiting. |
| `UPSTASH_REDIS_REST_TOKEN` | server · **secret** | recommended | Upstash Redis REST token. |
| `NEXT_PUBLIC_SUPABASE_URL` | public | for accounts | Supabase project URL. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | public | for accounts | Supabase **publishable / anon** key. This key is safe in the browser because Row Level Security enforces access. |

> [!IMPORTANT]
> Only the two Supabase values are `NEXT_PUBLIC_`. Never give a secret key (for example the Supabase `service_role` key) a `NEXT_PUBLIC_` prefix, because Next.js inlines those values into browser JavaScript.

`NEXT_PUBLIC_*` values are inlined at **build time**, so rebuild after you change them.

---

## ✦ External services

Each service is optional and independent. Free tiers are enough for development and small deployments.

| Service | Used for | Without it |
|---|---|---|
| **Google Gemini** | Assistant replies, agent runs, document summaries | Simulated provider: template replies labelled "Simulated response" |
| **Finnhub** | Live quotes and symbol search in Finance → Markets | The Markets tab shows "Market data is not connected" |
| **Upstash Redis** | Rate limits shared across instances and restarts | In-memory limiter, per server process |
| **Supabase** | Optional sign-in and cloud sync of the workspace | Demo profile and `localStorage` only |

<details>
<summary><b>Supabase setup (optional accounts)</b></summary>

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor**, then run [`supabase/schema.sql`](supabase/schema.sql). It creates `public.user_state` with Row Level Security, so each user can only read and write their own row.
3. Copy the project URL and the publishable key into `.env.local`.
4. For local testing you can turn off **Authentication → Email → Confirm email**.

The app never uses the `service_role` key.

</details>

---

## ✦ Architecture

```mermaid
flowchart LR
  subgraph Browser
    UI[Pages & dashboard] --> Store[(App store<br/>localStorage)]
    UI --> Clients[lib/client/*<br/>ai · market · auth]
  end

  Clients -->|/api/*| Routes[Route handlers]

  subgraph Server["Server (Next.js)"]
    Routes --> RL{Rate limit}
    RL --> AI[AI provider registry]
    RL --> MK[Market service<br/>+ cache]
    AI --> SIM[Simulated]
    AI --> GEM[Gemini]
  end

  RL -.-> Redis[(Upstash Redis)]
  GEM -.-> Google[(Gemini API)]
  MK -.-> Finnhub[(Finnhub API)]
  Store -.optional sync.-> Supabase[(Supabase<br/>Auth + Postgres)]
```

### Service adapters

Every capability sits behind a small interface, so a service can be swapped without touching any component:

| Contract | Location | Implementations |
|---|---|---|
| `AiProvider` | `lib/services/ai/types.ts` | `simulated-provider.ts`, `gemini-provider.ts` |
| Market service | `lib/services/market.ts` | Finnhub (cached) |
| Rate limiter | `lib/services/ratelimit.ts` | Upstash, in-memory |
| `AuthAdapter` | `lib/client/auth.ts` | demo, Supabase |
| `DataAdapter` | `lib/client/storage.ts` + `lib/store.tsx` | `localStorage`, plus Supabase sync when signed in |

**Adding an AI provider:**

1. Create `lib/services/ai/<name>-provider.ts` that implements `AiProvider`. Read its key from `process.env` and always return `mode: "live"`.
2. Register it in `lib/services/ai/index.ts` with a `configured()` check.
3. Set `OBSID_AI_PROVIDER=<name>`.

Shared system prompts live in `lib/services/ai/prompts.ts`, so every model follows the same rules: reply in the user's language, never claim actions it cannot take, and give no personal investment advice.

---

## ✦ Project structure

```
.
├── app/
│   ├── (site)/              Public pages: landing + intelligence, agents, finance, …
│   ├── (auth)/              sign-in, sign-up
│   ├── dashboard/           overview, assistant, agents (new, [id], edit), workspace, finance, settings
│   ├── api/                 Route handlers (see API reference)
│   ├── globals.css          Design tokens (@theme) and global styles
│   ├── layout.tsx           Root layout, fonts, providers
│   ├── opengraph-image.tsx  Generated OG image
│   └── sitemap.ts, robots.ts
├── components/
│   ├── site/                Cinematic scenes, hero, worlds, navbar, footer, …
│   ├── dashboard/           Shell, feature views, agent builder, markets panel
│   ├── ui/                  Buttons, badges, modal, toast, tabs, fields, …
│   └── auth/                Auth form
├── lib/
│   ├── services/            Server-only: ai/, market, ratelimit, http, validate, auth, db
│   ├── client/              Browser adapters: http, ai, market, auth, storage
│   ├── supabase/            Supabase config + browser client
│   ├── data/                Static content: agents, docs, insights, finance samples
│   └── store.tsx            App state, persistence, migrations, cloud sync
├── supabase/schema.sql      Database schema + RLS policies
├── middleware.ts            Supabase session refresh (no-op without Supabase)
└── docs/                    README assets
```

---

## ✦ API reference

Every route returns `{ "data": … }` on success or `{ "error": { "code", "message" } }` on failure.
Error codes are `invalid_input` (400), `conflict` (409, the same agent task is already running), `rate_limited` (429, with a `Retry-After` header), `not_configured` (503), `upstream_error` (502/504), and `internal` (500).

| Method | Route | Body / query | Returns |
|---|---|---|---|
| `POST` | `/api/chat` | `{ messages: {role, content}[], agent?, watchlist? }` | `{ mode, provider, text, usedMarketData }` |
| `POST` | `/api/agents/run` | `{ agent: {name, category, instructions, capabilities, workflow}, task, watchlist? }` | `{ mode, provider, text, usedMarketData }` |
| `POST` | `/api/summarize` | `{ text }` (40 to 20,000 characters) | `{ mode, provider, text }` |
| `GET` | `/api/market/quotes` | `?symbols=SPY,AAPL` (1 to 12) | `{ quotes: Quote[], missing: string[] }`. Each quote has `time` (last trade), `fetchedAt`, and `source` (`live` or `cache`) |
| `GET` | `/api/market/status` | none | `{ exchange, isOpen, session, holiday, fetchedAt }` |
| `GET` | `/api/market/metrics` | `?symbol=AAPL` | 52-week high/low with dates, 13/26/52-week returns, company name, `fetchedAt`, `source` |
| `GET` | `/api/market/search` | `?q=tesla` | `{ symbol, description, type }[]` |
| `GET` | `/api/ai/status` | none | Active AI provider |
| `GET` | `/api/system/status` | none | Status of AI, auth, data, market, rate limit, and integrations |

`mode` is always `"live"` (a real model answered) or `"simulated"` (a template answered). The UI labels simulated output.

**Connected context.** When a chat message or agent task mentions a ticker (`$AAPL`, or a symbol from the user's watchlist, or "my watchlist"), the server adds the matching Finnhub quotes, with their source and last-trade time, to the model's context. Quotes come from the same shared cache as Finance → Markets, so no extra Finnhub calls are made within a minute. `usedMarketData` tells the UI when this happened.

**Data plan note.** Historical price candles are a paid Finnhub feature, so OBSID shows the free-plan context instead: the 52-week range and period returns from basic financials.

<details>
<summary>Example</summary>

```bash
curl -s http://localhost:3000/api/chat \
  -H "content-type: application/json" \
  -d '{"messages":[{"role":"user","content":"Plan my week in three bullets."}]}'
```

```json
{ "data": { "mode": "live", "provider": "gemini", "text": "- Monday: …" } }
```

</details>

---

## ✦ Rate limits

Limits apply per visitor (by IP) and are defined in [`lib/services/ratelimit.ts`](lib/services/ratelimit.ts):

| Bucket | Routes | Limit |
|---|---|---|
| `ai` | chat, agent runs, summaries | 15 requests / minute |
| `aiDaily` | same | 200 requests / day |
| `market` | quotes, search | 40 requests / minute |

Market responses are also cached on the server: quotes for 60 seconds and searches for 10 minutes. This protects the free quota.

---

## ✦ Security model

- **Secrets stay on the server.** Gemini, Finnhub, and Upstash keys are read only in modules marked `server-only`.
- **Input validation.** Every route validates its input with message counts, length caps, and a symbol whitelist (`lib/services/validate.ts`).
- **Least privilege.** The Supabase publishable key only grants what RLS allows: a user's own `user_state` row.
- **Upstream errors are mapped to friendly messages.** Raw provider responses are logged on the server and never forwarded to the client.
- **No impersonation.** The AI is instructed never to claim it browsed, executed, or sent anything.

Found a vulnerability? Please follow [SECURITY.md](SECURITY.md) and don't open a public issue.

---

## ✦ Data and privacy

- **Without an account,** everything (conversations, agents, tasks, documents, holdings, preferences) is stored in the visitor's own browser under the key `obsid:v1`. Users can reset their data in Settings.
- **With Supabase sign-in,** the same workspace syncs to the `user_state` row of that user. Signing out clears it from the device.
- **Sent to AI providers:** messages and documents are sent to the configured AI provider only when the user asks for a reply or a summary.
- **Finance:** holdings are never sent to market data providers. Only ticker symbols are.

---

## ✦ Design system

| Token | Value | Use |
|---|---|---|
| `--color-ink` | `#000000` | Deepest background |
| `--color-base` | `#000000` | Page background |
| `--color-surface` | `#0a0a0a` | Cards |
| `--color-elevated` | `#121212` | Raised surfaces |
| `--color-lime` | `#f5f5f5` | Primary accent (white) |
| `--color-lime-soft` | `#ffffff` | Highlights |
| `--color-lime-deep` | `#8a8a8a` | Muted accent (gray) |

The palette is strictly monochrome. Colour is kept only for meaning: `warn` (amber), `danger` (red), and `info` (blue) in alerts and status badges. The `lime` token names are historical and now map to white and gray.

Typography uses `display-xl`, `display-lg`, and `lede` utility classes. Motion uses one easing curve (`[0.22, 1, 0.36, 1]`) everywhere.

> [!NOTE]
> Tailwind 4 maps `--color-base` onto `text-base`, so use `text-[1rem]` for the default font size.

---

## ✦ Accessibility and performance

- Respects `prefers-reduced-motion`, and there is also an in-app motion setting
- Canvas scenes cap device pixel ratio, pause off-screen, and stop in hidden tabs
- Semantic landmarks, labelled controls, `aria-invalid` on fields, and visible focus states
- No horizontal overflow from 390 px to 1440 px or wider
- Static pages are prerendered at build time

---

## ✦ Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run typecheck` | `tsc --noEmit` |

---

## ✦ Deployment

OBSID deploys to any Node.js host. [Vercel](https://vercel.com) is the simplest:

1. Import `obsidcom/obsid` in Vercel.
2. Add the variables from [Configuration](#-configuration) under **Settings → Environment Variables**.
3. Deploy. **Redeploy** after you change variables, because `NEXT_PUBLIC_*` values are build-time.

If chat replies are still labelled "Simulated response" after deploying, the AI variables are missing on the host.

---

## ✦ Testing and quality

- **CI:** each push and pull request runs typecheck and a production build ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)).
- **Manual QA checklist** before a release:
  - [ ] Every route returns 200, and an unknown URL returns the 404 page
  - [ ] No console errors on desktop and mobile widths
  - [ ] Chat, agent run, and summary each return `mode: "live"` with keys set and `"simulated"` without them
  - [ ] Markets loads quotes, search adds a symbol, and an unknown symbol shows "No quote available"
  - [ ] The rate limit returns 429 with `Retry-After`
  - [ ] No horizontal overflow at 390, 768, 1024, and 1440 px

---

## ✦ Contributing

Contributions are welcome, and ideas and requests can go in [Issues](https://github.com/obsidcom/obsid/issues). Please read [CONTRIBUTING.md](CONTRIBUTING.md) for setup, branch naming, commit style, and the pull request checklist. By participating you agree to the [Code of Conduct](CODE_OF_CONDUCT.md).

---

## ✦ FAQ

<details>
<summary><b>Do I need any API keys to run it?</b></summary>

No. Without keys, OBSID runs in demo mode with clearly labelled simulated responses and browser storage.

</details>

<details>
<summary><b>Is the finance section investment advice?</b></summary>

No. It is educational. Portfolio values are whatever you enter, and market quotes may be delayed and show their last-trade time.

</details>

<details>
<summary><b>Where is my data stored?</b></summary>

In your browser by default. If accounts are enabled and you sign in, your data is also stored in your own row in Supabase. See [Data and privacy](#-data-and-privacy).

</details>

<details>
<summary><b>Why does chat say "Simulated response"?</b></summary>

No AI provider is configured on the server. Set `OBSID_AI_PROVIDER=gemini` and `GEMINI_API_KEY`, then restart.

</details>

---

## ✦ License

No open-source license has been chosen yet, so all rights are reserved by the project owner. Contact the maintainers before you reuse code outside this repository.

<div align="center">

<br />

**OBSID** · One Network. Infinite Intelligence.

</div>
