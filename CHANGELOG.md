# Changelog

All notable changes to this project are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org).

## [Unreleased]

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
