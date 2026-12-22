# Financify

A free, manual-first web app that helps you track your finances and learn
financial responsibility. Built with React, TypeScript and Supabase.

## Getting started

```sh
npm install
cp .env.example .env   # then fill in your Supabase URL and publishable key
npm run dev
```

The first time you run the end-to-end tests, install the browser with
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
| `npm run db:new <name>` | Create a new, empty migration file                         |
| `npm run db:push`       | Apply new migrations to the hosted project (link it first) |

To push migrations to your hosted project, link it once with
`npx supabase login` and `npx supabase link --project-ref <your-project-ref>`.

## Continuous integration

Every pull request and every push to `main` runs lint, type check, unit tests
with coverage and the production build (`.github/workflows/ci.yml`). When
Netlify finishes a deploy, the Playwright and accessibility tests run against
it (`.github/workflows/e2e.yml`). To run them locally against any URL, set
`PLAYWRIGHT_BASE_URL`.

`main` is protected: changes arrive only through pull requests with passing
checks. The one-time GitHub setup is in
[docs/branch-protection.md](docs/branch-protection.md).

## Deployment

Netlify builds the site from `netlify.toml` and publishes a deploy preview for
every pull request. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`
under Site configuration > Environment variables in Netlify.

## Licence

MIT, see [LICENSE](LICENSE).
