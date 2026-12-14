# AHRMS — Animal Harassment Records Management System

Next.js App Router app for police, shelter staff, reviewers and administrators. Better Auth handles sign-in;
Drizzle reads and writes the AHRMS tables in PostgreSQL. Schema and synthetic seed data come from
[ybargs/ahrms_updating_ui](https://github.com/ybargs/ahrms_updating_ui) (`sql/01_schema.sql`, `data/csv/`).

## Configuration

| Variable | Required | Purpose |
|---|---|---|
| `DATABASE_URL` | yes | PostgreSQL connection string |
| `BETTER_AUTH_SECRET` | yes | Signs session cookies (32+ random bytes, e.g. `openssl rand -hex 32`) |
| `BETTER_AUTH_URL` | yes outside Vercel | Public base URL, e.g. `http://localhost:3000` |

No email provider is connected: password-reset links are only printed to the server log in development.

## Database setup (PostgreSQL)

The upstream SQL is MySQL, so this app carries a PostgreSQL translation with the same tables and columns.
Run these from the `web/` folder; the CSVs are the repo's own `data/csv/`.

```bash
psql "$DATABASE_URL" -f scripts/schema.sql                 # AHRMS tables
node scripts/migrate-auth.mjs                              # Better Auth tables: user, session, account, verification
SEED_DIR=../data/csv DEMO_PASSWORD='<choose-a-password>' node scripts/seed.mjs
```

The seed gives every seeded staff member a login with `DEMO_PASSWORD`, for example
`maria.villanueva@ahrms.test` (administrator), `ricardo.santos@ahrms.test` (police officer),
`bea.lopez@ahrms.test` (shelter staff) and `leticia.granado@ahrms.test` (reviewer).

## Develop and test

```bash
pnpm install
pnpm dev
pnpm typecheck
pnpm test        # rebuilds TEST_DATABASE_URL (default postgres://postgres@localhost:5433/ahrms_test) from the schema and CSVs
```

Tests need a reachable PostgreSQL and the upstream CSVs (`SEED_DIR=../data/csv` when run from `web/`; the default is `/tmp/ahrms-src/data/csv`).
`next build` skips type errors (`next.config.mjs`), so run `pnpm typecheck` before shipping.
