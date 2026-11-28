# PriceTracker

[![CI](https://github.com/OlenkaSenyk/PriceTracker/actions/workflows/ci.yml/badge.svg)](https://github.com/OlenkaSenyk/PriceTracker/actions/workflows/ci.yml)

A price monitoring app: add a link to a product, and PriceTracker records its price over time,
draws the history and sends a Telegram message when an alert rule matches. The interface is in
Ukrainian. Everything runs on free tiers.

## Features

- Sign up and sign in with Supabase Auth
- Product list, dashboard and search
- Price history chart and table for 24 hours, 7 days, 30 days or all time
- Manual refresh and scheduled refresh through GitHub Actions
- Per product refresh interval (1 to 168 hours, 4 by default) and pause
- Telegram alerts, with the chat linked from the settings page

## Tech stack

| Part | Tools |
| --- | --- |
| Frontend | Next.js 16, React 19, Tailwind CSS 4, shadcn/ui, TanStack Query, Recharts, zod |
| Backend | NestJS 12, TypeORM, Cheerio |
| Database and auth | Supabase (Postgres) |
| Quality | Vitest, oxlint, ESLint, Prettier, GitHub Actions |
| Hosting | Vercel (frontend), Render (backend) |

## Project structure

```
backend/src/features/    auth, users, products, price-history, scraping,
                         scheduled-refresh, alerts, telegram, health
backend/src/database/    connection options and migrations
frontend/src/app/        routes
frontend/src/features/   auth, dashboard, products, price-history, alerts, settings
.github/workflows/       CI and scheduled price refresh
render.yaml              Render blueprint for the backend
```

## Getting started

You need Node.js with npm and a free [Supabase](https://supabase.com) project. The root
`package.json` installs Node 24 locally, and the npm scripts use it.

### 1. Install

```bash
npm install
npm run install:all
```

### 2. Configure

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

| File | Variable | Value |
| --- | --- | --- |
| `backend/.env` | `DATABASE_URL` | Supabase connection string, **Session pooler** |
| | `SUPABASE_URL` | Project URL |
| | `SUPABASE_ANON_KEY` | Anon key |
| | `FRONTEND_URL` | Origin allowed by CORS |
| | `TELEGRAM_BOT_TOKEN` | Optional, needed for alerts |
| `frontend/.env` | `NEXT_PUBLIC_SUPABASE_URL` | Project URL |
| | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Anon key |
| | `NEXT_PUBLIC_API_URL` | Backend URL, `http://localhost:3001` locally |

### 3. Create the tables

```bash
npm run migration:run --prefix backend
```

The migrations enable **Row Level Security** on every table. The API connects to Postgres directly
and needs no policies; RLS closes the public Supabase Data API. A migration that adds a table must
enable it too.

### 4. Run

```bash
npm run dev
```

The frontend runs on <http://localhost:3000>, the API on <http://localhost:3001>.

### Telegram alerts

1. Create a bot with [@BotFather](https://t.me/BotFather) (`/newbot`).
2. Put its token into `TELEGRAM_BOT_TOKEN` and restart the backend.
3. In the app open the settings page, connect Telegram and press **Start** in the bot.

## Alert rules

Rules are checked after every successful price refresh. A new rule is also checked right away
against the last known price.

| Rule | Fires when |
| --- | --- |
| Price below | the price reaches the threshold; again only after it has been above it |
| Percent drop | the price fell by at least this percentage since the previous check |
| Any change | the price differs from the previous check |

Prices in different currencies are never compared. Email alerts are not implemented yet.

## How prices are read

The scraper downloads the page and looks for schema.org `Product` or `ProductGroup` data, then
for OpenGraph price tags. For product groups it takes the variant that matches the link. A product
marked as unavailable is reported as out of stock, and its price is not recorded.

Limitations:

- prices rendered only by JavaScript are not supported;
- some shops refuse requests from servers (HTTP 403). The app reports it and does not try to get
  around the restriction;
- check that a shop's terms allow automated requests before tracking it.

For safety, only `http` and `https` addresses on standard ports are requested, private network
addresses are blocked, and a page is limited to 15 seconds and 10 MB.

## Scripts

Run from the repository root.

| Command | Description |
| --- | --- |
| `npm run dev` | Start both apps in watch mode |
| `npm run build` | Build both apps |
| `npm run lint` | Lint both apps |
| `npm run format` / `npm run format:check` | Prettier |
| `npm test` | Backend unit tests |
| `npm run test:e2e --prefix backend` | Backend end-to-end tests |
| `npm run typecheck --prefix backend` | Type check, including tests |
| `npm run migration:generate --prefix backend -- src/database/migrations/Name` | New migration |
| `npm run refresh:due --prefix backend` | Refresh due products once (build first) |

## API

All routes except `/health` need a Supabase access token: `Authorization: Bearer <token>`.
Paged routes return `{ items, total, page, pageSize }`, with at most 100 items per page. The chart
route returns up to 200 points and keeps the price extremes.

Requests are limited per user and route: 120 a minute, 20 for creating products and alert rules,
and 10 for refreshing a price or linking Telegram.

| Route | Methods |
| --- | --- |
| `/health` | GET |
| `/products?page=&pageSize=&search=` | GET |
| `/products` | POST |
| `/products/overview` | GET |
| `/products/options` | GET |
| `/products/:id` | GET, PATCH, DELETE |
| `/products/:productId/refresh` | POST |
| `/products/:productId/snapshots?range=24h\|7d\|30d\|all&page=&pageSize=` | GET |
| `/products/:productId/snapshots/chart?range=` | GET |
| `/products/:productId/alert-rules` | GET, POST |
| `/alert-rules?page=&pageSize=` | GET |
| `/alert-rules/:id` | PATCH, DELETE |
| `/users/me` | GET, PATCH |
| `/telegram/link` | POST, DELETE |
| `/telegram/link/confirm` | POST |

## Deployment

1. **Backend on Render:** create a Blueprint from this repository. `render.yaml` describes the
   service; enter `DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `FRONTEND_URL` and
   `TELEGRAM_BOT_TOKEN` when asked.
2. **Frontend on Vercel:** import the repository, set the root directory to `frontend` and add the
   three `NEXT_PUBLIC_*` variables before the first build.
3. Set `FRONTEND_URL` on Render to the Vercel address.
4. In Supabase, set **Authentication → URL Configuration → Site URL** to the Vercel address.

Run new migrations against the database before deploying code that needs them.

The free Render service sleeps after 15 minutes without requests, so the first request after a
pause takes about a minute.

### Scheduled refresh

[`refresh-prices.yml`](.github/workflows/refresh-prices.yml) runs every hour and refreshes the
products whose interval has passed. Paused products are skipped. Add the `DATABASE_URL` and
`TELEGRAM_BOT_TOKEN` repository secrets under **Settings → Secrets and variables → Actions**.

GitHub may delay scheduled runs, and it disables them in public repositories after 60 days without
activity.

### Continuous integration

[`ci.yml`](.github/workflows/ci.yml) checks formatting, lint, types, tests and builds on every
push to `main` and on pull requests. Render deploys the backend only after the checks pass.
