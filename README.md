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

## Deploy to Vercel

1. **Create a Vercel project** linked to this repo.
2. **Provision Postgres** (Neon via Vercel Marketplace is a good fit). Set `DATABASE_URL` in Vercel env vars.
3. **Set required env vars:**
   - `AUTH_SECRET` — production random secret
   - `AUTH_URL` — `https://your-domain.com`
   - `DATABASE_URL` — production connection string
4. **Run migrations** against production before first deploy:
   ```bash
   DATABASE_URL="postgres://..." pnpm db:migrate
   ```
5. **Optional — GitHub OAuth:**
   - Create a GitHub OAuth app with callback `https://your-domain.com/api/auth/callback/github`
   - Set `AUTH_GITHUB_ID` and `AUTH_GITHUB_SECRET` in Vercel
6. **Deploy.** Vercel runs `pnpm build` by default.

### Vercel notes

- Use a **pooled** connection string for serverless (Neon pooler URL).
- `AUTH_URL` must match your production domain exactly.
- Public collection pages benefit from Vercel's CDN; cache tags invalidate on mutation via `revalidateTag`.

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
