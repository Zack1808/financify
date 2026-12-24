# Financify

A free, manual-first web app for tracking personal finances and learning
financial responsibility. Built with React, TypeScript and Supabase.

## Getting started

```sh
npm install
cp .env.example .env   # then fill in the Supabase URL and publishable key
npm run dev
```

Before the first end-to-end run, install the browser with
`npx playwright install chromium`.

## Scripts

| Script                  | What it does                                               |
| ----------------------- | ---------------------------------------------------------- |
| `npm run dev`           | Start the Vite dev server                                  |
| `npm run build`         | Type-check and build for production                        |
| `npm run preview`       | Serve the production build locally                         |
| `npm run lint`          | Lint the project with ESLint                               |
| `npm run typecheck`     | Type-check the whole project                               |
| `npm run format`        | Format all files with Prettier                             |
| `npm test`              | Run the unit tests once with Vitest                        |
| `npm run test:watch`    | Run the unit tests in watch mode                           |
| `npm run test:e2e`      | Run the end-to-end and accessibility tests with Playwright |
| `npm run test:coverage` | Run the unit tests with a coverage report                  |

## Database

The database schema lives in `supabase/migrations` as SQL files. Run a local
Supabase with the [Supabase CLI](https://supabase.com/docs/guides/local-development)
(installed as a dev dependency; it needs Docker Desktop running):

| Script                  | What it does                                               |
| ----------------------- | ---------------------------------------------------------- |
| `npm run db:start`      | Start local Supabase (API on port 54321, Studio on 54323)  |
| `npm run db:stop`       | Stop it                                                    |
| `npm run db:status`     | Show the local URLs and keys                               |
| `npm run db:reset`      | Recreate the local database from the migrations and seed   |
| `npm run db:test`       | Run the pgTAP database tests in `supabase/tests`           |
| `npm run db:types`      | Regenerate `src/types/database.types.ts` after a migration |
| `npm run db:new <name>` | Create a new, empty migration file                         |
| `npm run db:push`       | Apply new migrations to the hosted project (link it first) |

New tables, sequences and functions in `public` start with no access for the
`anon` and `authenticated` roles. Each migration grants exactly what a role
needs, next to the Row Level Security policies that go with it.

Pushing migrations to the hosted project needs a one-time link:
`npx supabase login`, then `npx supabase link --project-ref <project-ref>`.

## Continuous integration

Every pull request and every push to `develop` or `main` runs:

- lint, type check, unit tests with coverage and the production build (`ci.yml`)
- the migrations on a fresh local database, a SQL lint, the pgTAP tests and a
  check that the generated database types are current (`db.yml`)
- the Playwright and accessibility tests against the Netlify deploy, once
  Netlify has finished it (`e2e.yml`)

Once a day, `supabase-keep-alive.yml` calls the `keep_alive()` database
function, so the free Supabase project is never paused for inactivity. It
needs two repository secrets, described in
[docs/github-secrets.md](docs/github-secrets.md).

Every Sunday, `db-backup.yml` dumps the database, checks that the dump
restores into an empty database with the same row counts, encrypts it with
age and keeps it for 90 days as a workflow artifact. Nothing unencrypted is uploaded
or committed. How to restore a backup is in
[docs/database-backups.md](docs/database-backups.md).

Locally, `npm run test:e2e` builds and serves the app itself. To test a site that is
already online instead, such as a deploy preview, set `PLAYWRIGHT_BASE_URL` in
that terminal first. It is optional and does not
belong in `.env`.

`main` is protected: changes arrive only through pull requests with passing
checks. The one-time GitHub setup is in
[docs/branch-protection.md](docs/branch-protection.md).

## Deployment

Netlify builds the site from `netlify.toml` and publishes a deploy preview for
every pull request. With `develop` added under Site configuration > Build &
deploy > Branches and deploy contexts > Branch deploys, every push to
`develop` gets its own deploy too, and `e2e.yml` tests it like a preview. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`
under Site configuration > Environment variables in Netlify.

Security headers (Content-Security-Policy, HSTS and others) are set in
`netlify.toml`. `vite preview` serves the same ones, so a page that breaks
under the policy shows up locally before it is deployed. A new third-party
script, font or API needs its origin added to the policy there.

## Licence

MIT, see [LICENSE](LICENSE).
