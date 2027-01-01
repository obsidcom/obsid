# Changelog

All notable changes to this project are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org).

## [Unreleased]

## [0.7.0] - 2027-01-01

### Added
- Market news: a News tab in Finance with live Finnhub headlines, top stories or any watchlist symbol's news from the past week, each linking to the original article
- The Assistant answers news questions ("latest news on NVDA", "berita pasar hari ini") from real Finnhub headlines and names the source and date
- New route: `/api/market/news`

## [0.6.0] - 2027-01-01

### Added
- Ask about your work: with "Use my workspace" on, the Assistant answers from your own tasks, projects, documents, and recent agent runs, and the reply is labelled "Your workspace"; the workspace is sent only when the toggle is on
- Overview card with example questions that open the Assistant with your workspace on

## [0.5.0] - 2026-12-31

### Added
- Agent teams (/dashboard/agents/team): put up to three agents on one job; each step streams live and builds on the previous agent's result, every step is saved to that agent's history, and the result can be saved, turned into tasks, or shared
- Shareable answers: publish any Assistant answer, agent result, team result, or daily brief as a read-only link (/s/…), stored in Upstash Redis for 90 days and never indexed by search engines
- Scheduled daily brief: when turned on (Overview or Settings → Preferences), the brief is written automatically the first time OBSID is opened each day

### Fixed
- The daily brief no longer labels normal tasks as high priority

## [0.4.0] - 2026-12-31

### Added
- Daily brief on the Overview: one click writes a short brief of your open tasks, watchlist moves (live Finnhub quotes), and recent agent runs, streamed live and built only from your own workspace data
- The brief can be saved to Workspace documents, and its next steps turned into tasks

## [0.3.2] - 2026-12-31

### Added
- $OBSID token section on the homepage and About page (X Layer, launched on Xeno), with a copyable contract address; the address is also in the footer and README

### Fixed
- "Create tasks" from an Assistant answer or an agent result always said "Tasks already exist", even though the tasks were added
- Share cards serve static images with Content-Length so X shows the preview image

## [0.3.1] - 2026-12-31

### Changed
- No sample or illustrative data anywhere: the Finance sample portfolio, starter workspace items, and scripted agent flows are removed; earlier sample holdings are cleared on load
- /agents runs the selected agent live on an editable request, streamed
- /finance shows a live Finnhub market snapshot with market status and fetch time
- Infrastructure, Docs, Terms, and the footer describe the providers actually in use (Gemini, Finnhub, Upstash, Supabase) and their labelled fallbacks
- Settings: password change uses Supabase Auth for signed-in users; non-functional notification and connected-app settings are removed

## [0.3.0] - 2026-12-31

### Added
- Streaming AI: Assistant replies and agent results appear as they are written (Gemini streaming over server-sent events), with a paced typewriter reveal
- Agents show a Live output card while a run is in progress
- Stop keeps the part of a reply that was already written, marked as stopped
- Simulated mode streams its template replies word by word, still labelled Simulated

### Changed
- /api/chat and /api/agents/run accept {stream: true}; JSON responses are unchanged

## [0.2.0] - 2026-12-28

### Added
- Connected ecosystem: save Assistant answers and agent results to Workspace documents, turn their "Next steps" into tasks, send any task to the Assistant or an agent, and see each task's agent result from the task list
- Agents can work on a Workspace task, link the run to it, and mark it done from the result
- The Assistant and agents use live Finnhub quotes when a message mentions a ticker, labelled "Finnhub market data"
- Finance → Markets: US market open/closed status, live vs cached labels with fetch time, per-symbol details (52-week range with dates, 13/26/52-week returns), and "Ask the Assistant" for any symbol
- Finance insights link to a conversation about the current allocation
- New routes: `/api/market/status`, `/api/market/metrics`
- Security headers on every response, and `no-store` on API responses

### Changed
- Stronger system prompts: answer first, Markdown structure, today's date, conversation context, Next steps only for plans, and no assumptions about the user
- Agent runs show honest status: the workflow is shown as the plan; no simulated step-by-step progress
- Markdown in AI output now renders properly: bold, italic, inline code, headings, code blocks, and multi-line list items

### Fixed
- Long conversations failed with "conversation could not be read" when the context window started with an assistant reply
- Double Enter or double click could send a message or start an agent run twice; duplicate concurrent runs are also rejected on the server (409)
- Document summaries showed raw Markdown symbols
- Market data calls for the same symbol are shared between Finance, the Assistant, and agents instead of being fetched separately

## [0.1.0] - 2026-12-27

### Added
- Cinematic landing page with eight worlds (Hero, Intelligence, Network, Neural Core, Ecosystem, Data Flow, Applications, Final) and 12 canvas scenes
- Public pages: Intelligence, Agents, Finance, Infrastructure, Ecosystem, Insights, Docs, About, Privacy, Terms
- Dashboard: Overview, Assistant (multi-conversation), Agent Studio (builder, workflow editor, run history), Workspace, Finance, Settings
- Service adapter architecture for AI, market data, rate limits, auth, and storage
- Live AI through Google Gemini, with automatic fallback models and shared system prompts
- Live market watchlist and symbol search through Finnhub, with server-side caching
- Per-visitor rate limiting through Upstash Redis, with an in-memory fallback
- Optional Supabase accounts with Row Level Security and workspace cloud sync
- CI workflow (typecheck + build), contribution guide, security policy, and issue/PR templates
