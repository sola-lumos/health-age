# Vercel and PostgreSQL Deployment Runbook

Status: configuration-ready; provider credentials and production deployment remain environment-owned

Date: 2026-08-09

## Architecture

The Vercel project uses `backend/` as its root. Vercel detects `app/app.py` as the FastAPI entry point. The Vercel build script compiles React into ignored `backend/frontend_dist/`; FastAPI then serves the static application and `/api/*` from the same deployment.

Runtime mortality queries use PostgreSQL whenever `DATABASE_URL` is configured. Dataset acquisition never runs inside a web request or deployment function.

## Required environment variables

Configure `DATABASE_URL` separately for Development, Preview, and Production. Use a PostgreSQL URL with the psycopg driver:

```text
postgresql+psycopg://USER:PASSWORD@HOST:PORT/DATABASE?sslmode=require
```

Use the database provider's pooled endpoint for Vercel runtime functions. Never commit the value or paste it into `vercel.json`.

Vercel applies environment-variable changes only to new deployments, so redeploy after adding or rotating `DATABASE_URL`.

Official references:

- https://vercel.com/docs/frameworks/backend/fastapi
- https://vercel.com/docs/functions/runtimes/python
- https://vercel.com/docs/environment-variables
- https://vercel.com/docs/integrations

## One-time environment setup

1. Provision separate non-production and production PostgreSQL databases through an approved managed provider.
2. Enable TLS, automated backups, and provider access controls.
3. Add the pooled runtime URL as `DATABASE_URL` to the corresponding Vercel environment.
4. Use a direct/admin connection only from a controlled operator environment for migrations and ingestion.
5. Link the Vercel project locally when deployment verification is authorised.

Example variable commands after project linking:

```bash
vercel env add DATABASE_URL preview
vercel env add DATABASE_URL production
vercel env add DATABASE_URL development
```

## Migrate and load

Do not run schema migration or dataset ingestion automatically in every Vercel build. Preview builds can run concurrently, and data activation is a controlled operation.

From a trusted operator environment, temporarily expose the target database URL as `DATABASE_URL`, then run:

```bash
cd backend
uv sync --locked
uv run alembic upgrade head
uv run python -m app.ingestion.cli
```

Run the ingestion command a second time and confirm `idempotent=True`.

Verify:

```sql
SELECT count(*) FROM mortality_observation;
SELECT status, rows_loaded FROM ingestion_run ORDER BY started_at DESC LIMIT 1;
SELECT rule_code, severity, status, affected_rows
FROM data_quality_result
ORDER BY id;
```

Expected initial governed load:

- 525 mortality observations;
- one successful ingestion run;
- 12 rows with both official measures preserved as `NULL`;
- female overall 2024 rate `5.3000`; and
- male overall 2024 rate `6.4000`.

## Deploy and verify

The project root must be `backend`. Preview deployments use branch-specific Preview variables; Production uses Production variables.

After deployment, verify:

1. `/` returns the React application;
2. `/api/health` returns HTTP 200;
3. `/api/sources` returns the governed source inventory;
4. `/api/assessment` returns the PostgreSQL-backed 2024 rate for female and male requests;
5. `/api/savings` retains its current response contract;
6. response security headers remain present; and
7. Vercel runtime logs contain no database URL, request body, or credential.

## Failure and rollback

- Missing or unreachable PostgreSQL data returns a structured unavailable population result; it must not fabricate a value.
- Roll application code back through Vercel deployment promotion only after confirming schema compatibility.
- Use `alembic downgrade` only after reviewing the generated SQL and confirming a restorable backup.
- A bad dataset load remains rejected and inactive; correct the source or pipeline and create a new governed dataset version.
- Provider-specific backup frequency, retention, and recovery objectives must be completed in the Data Management Plan before Production launch.
