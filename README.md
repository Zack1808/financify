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

## Continuous integration

Every pull request and every push to `main` runs lint, type check, unit tests
with coverage and the production build (`.github/workflows/ci.yml`).

# Source layout and import rules

Code is organised by feature. Everything about budgets lives in
`features/budgets`; only truly shared pieces live in `components`, `hooks` and
`lib`. Tests sit next to the code they test.

| Folder        | What goes here                                                     |
| ------------- | ------------------------------------------------------------------ |
| `entries/`    | The two Vite entry points: `marketing/main.tsx` and `app/main.tsx` |
| `marketing/`  | Marketing-only pages and sections (outside the PWA)                |
| `app/`        | PWA shell wiring: providers, router, layouts, PWA prompts          |
| `features/`   | One folder per feature, each with its own `index.ts`               |
| `components/` | Shared UI: the design system, layout, feedback and charts          |
| `hooks/`      | Shared React hooks                                                 |
| `lib/`        | Framework-free helpers: Supabase client, money, dates, i18n        |
| `config/`     | Validated environment variables and app constants                  |
| `content/`    | Markdown lessons per language                                      |
| `locales/`    | UI translations per language                                       |
| `styles/`     | Tailwind import and design tokens                                  |
| `types/`      | Generated database types                                           |
| `test/`       | Test setup, render helpers, mocks and factories                    |

## Import rules

Code flows one way: shared building blocks, then features, then the app and
marketing shells, then the entry points. ESLint (`boundaries/dependencies`)
fails the lint when a rule is broken.

| From          | May import                                                                  |
| ------------- | --------------------------------------------------------------------------- |
| `entries/`    | `app`, `marketing` and all shared folders                                   |
| `app/`        | features (through their `index.ts` only) and all shared folders             |
| `features/x`  | its own files, other features through their `index.ts` only, shared folders |
| `marketing/`  | shared folders                                                              |
| `components/` | `components`, `hooks`, `lib`, `config`, static folders                      |
| `hooks/`      | `hooks`, `lib`, `config`, static folders                                    |
| `lib/`        | `lib`, `config`, static folders                                             |
| `config/`     | `config`, static folders                                                    |
| `test/`       | anything                                                                    |

Static folders are `styles`, `locales`, `content` and `types`. Test files
(`*.test.ts(x)`) may also import from `test/`.

## Conventions

- Import across folders with the `@/` alias (`@/lib/money`), and inside a
  feature with relative paths.
- Write components and functions as arrow functions:
  `export const Button = (props: ButtonProps) => { ... }`.
- Folders in kebab-case, components and their files in PascalCase, hooks
  start with `use`, tests end in `.test.ts(x)`.

## Licence

MIT, see [LICENSE](LICENSE).
