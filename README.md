# LinkVault

A full-stack bookmark manager: save links with tags, search your library, and share curated collections publicly.

Built as a portfolio piece to demonstrate end-to-end TypeScript, Server Components, Server Actions, Postgres full-text search, and deliberate cache invalidation on Vercel.

## Architecture

```
Browser
  │
  ├─ Server Components (RSC) ──► lib/queries/* ──► Drizzle ──► PostgreSQL
  │
  └─ Client Components ──► Server Actions ──► Zod validation ──► lib/queries/*
                                    │
                                    └─► revalidatePath / revalidateTag
```

| Layer | Responsibility |
|-------|----------------|
| `app/` | Routes, layouts, server-rendered pages |
| `components/` | UI; client components only where interactivity is needed |
| `lib/validations/` | Shared Zod schemas (client + server) |
| `lib/actions/` | Server Actions — mutations, typed `ActionResult` |
| `lib/queries/` | Data access; no React imports |
| `lib/db/schema/` | Drizzle schema — single source of truth for types |

### Why App Router + Server Actions?

- **Default to the server.** List pages, search, and public collections render on the server with direct DB access — no client-side fetch waterfalls.
- **Mutations stay colocated with the UI** via Server Actions instead of ad-hoc API routes, with Zod validation at the boundary.
- **Typed results** (`ActionResult<T>`) drive loading and error states without throwing into the client.

### Why Drizzle over Prisma?

- Schema is TypeScript — types flow into queries with no codegen step.
- SQL-like API for Postgres features (FTS `tsvector`, raw expressions) without fighting an abstraction.
- Smaller runtime than the Prisma client.

### Auth & sessions

- **Database sessions** (revocable): each login creates a `sessions` row; sign-out deletes it.
- Credentials login uses custom server actions (Auth.js Credentials provider is JWT-only).
- **Middleware** checks for the session cookie only (Edge-safe); `auth()` performs the real DB lookup in Server Components.

### Caching

| Surface | Strategy |
|---------|----------|
| Public `/c/[slug]` | `unstable_cache` (1h TTL) + per-slug `revalidateTag` |
| Authenticated pages | Always fresh — no cache on private data |
| After mutations | `revalidateCollectionCache()` / `revalidatePath("/")` |

## Features

- Email/password auth with revocable database sessions
- Link CRUD with metadata preview (SSRF-safe, rate-limited)
- Tags, Postgres full-text search, tag filters, pagination
- Collections with public share pages at `/c/[slug]`
- GitHub OAuth wired but disabled until env vars are set

## Prerequisites

- Node.js 20+
- pnpm
- Docker (local Postgres)

## Local setup

```bash
pnpm install
cp .env.example .env
# Set AUTH_SECRET: openssl rand -base64 32

docker compose up -d
pnpm db:migrate
pnpm db:seed          # optional demo user + public collection
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

**Demo credentials** (after seed):

| Field | Value |
|-------|-------|
| Email | `demo@linkvault.dev` |
| Password | `demopassword123` |
| Public collection | [/c/reading-list](http://localhost:3000/c/reading-list) |

Postgres runs on host port **54329** (see `docker-compose.yml`).

## Environment variables

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | Postgres connection string |
| `AUTH_SECRET` | Yes | Session secret (`openssl rand -base64 32`) |
| `AUTH_URL` | Yes | App URL (`http://localhost:3000` locally) |
| `AUTH_GITHUB_ID` | No | GitHub OAuth client ID |
| `AUTH_GITHUB_SECRET` | No | GitHub OAuth client secret |
| `SEED_DEMO_EMAIL` | No | Seed user email (default: `demo@linkvault.dev`) |
| `SEED_DEMO_PASSWORD` | No | Seed user password |
| `SEED_FORCE` | No | Set to `1` to recreate seed data |
| `PLAYWRIGHT_BASE_URL` | No | E2E base URL (default: `http://localhost:3001`) |
| `PLAYWRIGHT_PORT` | No | Dev server port for e2e (default: `3001`) |

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Dev server (Turbopack) |
| `pnpm build` | Production build |
| `pnpm typecheck` | TypeScript check (`tsc --noEmit`) |
| `pnpm test` | Unit tests (Vitest) |
| `pnpm test:watch` | Vitest watch mode |
| `pnpm test:e2e` | Playwright e2e tests |
| `pnpm test:e2e:install` | Download Playwright Chromium (one-time after install) |
| `pnpm db:migrate` | Apply migrations |
| `pnpm db:seed` | Insert demo data |
| `pnpm db:backfill-search` | Backfill `search_vector` for existing links |
| `pnpm db:studio` | Drizzle Studio |

## Testing

**Unit tests** cover Zod schemas and pure logic (metadata parsing, SSRF URL checks, slug/tag utils). No network or database.

```bash
pnpm test
```

**E2E tests** (Playwright) cover auth and create-and-share collection flows. Requires Postgres, migrations, seed data, and the Playwright browser binary:

```bash
pnpm test:e2e:install   # once after pnpm install
docker compose up -d
pnpm db:migrate
pnpm db:seed
pnpm test:e2e
```

Playwright starts the dev server on port `3001` by default (sets `AUTH_URL` to match). It reuses an existing local server when not in CI.

Playwright starts the dev server on port `3001` by default (sets `AUTH_URL` to match). It reuses an existing local server when not in CI.

## CI

GitHub Actions runs on every push to `main` and on pull requests (`.github/workflows/ci.yml`):

| Job | Steps |
|-----|-------|
| **quality** | `pnpm typecheck`, `pnpm test`, `pnpm build` |
| **e2e** | Postgres 16 service → migrate → seed → `pnpm test:e2e` |

Failed e2e runs upload a Playwright report artifact for debugging.

## Deploy to Vercel

### 1. Link the repo

1. Import the GitHub repo in [Vercel](https://vercel.com/new).
2. Vercel detects Next.js and `pnpm` from `pnpm-lock.yaml` / `vercel.json`.
3. **Do not deploy yet** — set env vars first.

### 2. Provision Postgres

Use [Neon](https://neon.tech) via the Vercel Marketplace (or any hosted Postgres).

- Add `DATABASE_URL` in Vercel → **Settings → Environment Variables**.
- Use the **pooled** connection string for serverless (Neon pooler URL, not the direct host).

### 3. Required environment variables

| Variable | Production value |
|----------|------------------|
| `DATABASE_URL` | Pooled Postgres URL |
| `AUTH_SECRET` | `openssl rand -base64 32` |
| `AUTH_URL` | `https://your-domain.vercel.app` (exact production URL) |

Optional: `AUTH_GITHUB_ID` + `AUTH_GITHUB_SECRET` for GitHub OAuth (callback: `https://your-domain/api/auth/callback/github`).

### 4. Run migrations (before first deploy)

Migrations are **not** run during `pnpm build` — apply them once against production:

```bash
DATABASE_URL="postgres://..." pnpm db:migrate
```

Optional demo data for a live portfolio demo:

```bash
DATABASE_URL="postgres://..." pnpm db:seed
```

### 5. Deploy

Push to `main`. Vercel builds with `pnpm build` and promotes the deployment.

- Preview deployments are created for pull requests automatically.
- `AUTH_URL` on preview branches should match the preview URL if you test auth there, or restrict auth testing to production.

### Vercel notes

- `vercel.json` pins `pnpm install` / `pnpm build` explicitly.
- `AUTH_URL` must match the deployment URL exactly (including `https://`).
- Public collection pages use `unstable_cache` + `revalidateTag`; cache invalidates on mutation.
- For interview demos, seed the production DB once and share `/c/reading-list`.

## Project structure

```
app/
  (auth)/          login, register
  (dashboard)/     links, collections
  c/[slug]/        public collection pages
components/
lib/
  actions/         Server Actions
  auth/            Auth.js config, session helpers
  cache/           revalidation helpers
  db/              Drizzle client + schema
  metadata/        URL metadata fetch
  queries/         data access layer
  validations/     Zod schemas
tests/
  unit/            Vitest
  e2e/             Playwright
```
