# Security Policy

## Supported versions

Security fixes are applied to the latest version on the `main` branch.

## Reporting a vulnerability

Please **do not open a public issue**. Instead, use GitHub's private
[**Report a vulnerability**](https://github.com/obsidcom/obsid/security/advisories/new) form.

Please include:

- A description of the issue and its impact
- Steps to reproduce, or a proof of concept
- Any suggested fix

We aim to acknowledge reports within 3 working days and to share a plan or a fix within 14 days.

## Scope notes

- API keys must only ever be read on the server. A key exposed in browser code, or a secret committed to the repository, is in scope.
- The Supabase publishable (anon) key is public by design. Access is enforced by Row Level Security in `supabase/schema.sql`. A way to bypass those policies is in scope.
- Rate-limit bypasses that allow unbounded use of paid or quota-limited providers are in scope.
