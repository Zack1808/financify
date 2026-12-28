# Security policy

Financify stores personal financial data, so security reports are welcome and
are handled before any other work.

## Supported versions

Only the live site, built from `main`, is supported. Fixes land on `develop`
first and reach `main` in the next release, or straight away for a serious
issue.

## Reporting a vulnerability

Report privately through GitHub: **Security > Report a vulnerability** in
this repository. Please do not open a public issue, pull request or
discussion for a security problem.

A useful report says:

- what is affected (a page, an API call, a database function, a workflow)
- the steps to reproduce it, or a proof of concept
- what an attacker could do with it

Reports are answered within 7 days. This is a small project maintained in
spare time, so a fix can take longer; the report stays private until a fix is
live, and the reporter is credited in the advisory unless they prefer not to
be.

## Scope

In scope: this repository and the deployed site, including Row Level Security
policies, database functions, authentication flows and the GitHub workflows.

Out of scope: denial of service and volume testing, findings that need a
compromised device or browser, missing best-practice headers without a
concrete impact, and the services Financify runs on (Supabase, Netlify,
GitHub, Cloudflare), which have their own programmes.

Please test only with accounts created for the purpose, and never access,
change or delete other people's data.

## How the app is protected

- Every table has Row Level Security enabled and forced; a pgTAP test fails CI
  for any table, view or function that misses a rule
  (`supabase/tests/database/00_security_baseline.test.sql`).
- The `anon` and `authenticated` roles get no default privileges; each
  migration grants exactly what is needed.
- No SQL or PostgREST filter is built from user input: lint rules forbid it,
  and `src/lib/supabase/filters.ts` escapes search text.
- A strict Content-Security-Policy and other security headers are set in
  `netlify.toml` and checked by an end-to-end test.
- CodeQL and `npm audit` run on every pull request and weekly; Dependabot
  keeps dependencies current.
- npm installs only versions that have been public for 3 days and never runs
  package install scripts (`.npmrc`); Dependabot waits the same 3 days.
- Only the publishable Supabase key ever reaches the browser or CI. The
  secret key is never stored in the repo, a workflow or the site.
- Database backups are encrypted before they leave the CI runner; only the
  maintainer holds the key.
