# Contributing to OBSID

Thanks for helping build OBSID. This guide covers everything you need, from first run to merged pull request.

## Getting set up

```bash
git clone https://github.com/obsidcom/obsid.git
cd obsid
npm install
cp .env.example .env.local   # keys are optional; demo mode works without them
npm run dev
```

## Workflow

1. **Open or pick an issue** first for anything larger than a small fix, so we can agree on the approach.
2. **Branch from `main`**, using a prefix:
   - `feat/…` new features
   - `fix/…` bug fixes
   - `docs/…` documentation
   - `refactor/…` code changes with no behaviour change
   - `chore/…` tooling and dependencies
3. **Commit** in small, focused steps using [Conventional Commits](https://www.conventionalcommits.org):
   `feat(markets): add price history sparkline`, `fix(assistant): keep scroll position on regenerate`
4. **Open a pull request** against `main` and fill in the template.

## Before you open a pull request

- [ ] `npm run typecheck` passes
- [ ] `npm run build` passes
- [ ] There are no console errors on the pages you touched, on desktop and mobile widths
- [ ] Demo and simulated states are still clearly labelled
- [ ] No secrets, `.env.local`, or personal data are committed
- [ ] The README and docs are updated if behaviour or configuration changed

## Code guidelines

- **TypeScript strict.** Avoid `any`; prefer small, explicit types.
- **Secrets on the server only.** Read keys in modules that import `server-only`. Never prefix a secret with `NEXT_PUBLIC_`.
- **Use the adapters.** New external services go behind an interface in `lib/services/` (server) and `lib/client/` (browser). Components never call third-party APIs directly.
- **Honest UI.** Never present simulated, sample, or delayed data as live. Label it.
- **Styling.** Use the Tailwind tokens in `app/globals.css`. Use `text-[1rem]` instead of `text-base` (see the README note).
- **Motion.** Respect `prefers-reduced-motion` and the in-app motion setting. Pause canvas work when it is off-screen.
- **Accessibility.** Label every control, keep focus visible, and don't rely on colour alone.

## Reporting bugs and requesting features

Use the issue templates. Include steps to reproduce, the expected and actual behaviour, and your browser and screen width.

## Security

Please don't report vulnerabilities in public issues. See [SECURITY.md](SECURITY.md).
