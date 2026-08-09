# PostgreSQL Integration Verification

Date: 2026-08-09

Branch baseline: `sola/dev` aligned to Kuan commit `85a25de`

## Scope

Integrated the governed PostgreSQL add-on without changing the five-screen journey, WHO tobacco
observation and recommendation, population-trend endpoint, savings contract, or browser-only goal
persistence. PostgreSQL stores public dataset lineage and cleaned observations only.

## Real PostgreSQL verification

An isolated PostgreSQL 17 container was used as a disposable non-production database.

- Alembic upgraded successfully to `20260809_0001`.
- The controlled OpenDOSM ingestion loaded 525 mortality observations.
- A repeated ingestion returned `idempotent=True` and reused the same ingestion run.
- The database-backed assessment integration test passed and returned the female 2024 rate `5.3`.
- No assessment answer, financial input, account, or browser goal table exists.

Follow-up migration `20260809_0002` added governed `evidence_rule` and `recommendation` tables to
match Kuan's conceptual ERD while keeping all user/session entities out of PostgreSQL. The model
constraint tests and generated PostgreSQL migration SQL passed.

## Automated verification

- Backend Ruff lint: passed.
- Backend Ruff format check: passed.
- Backend tests: 75 passed; the environment-gated PostgreSQL test was skipped in the ordinary run
  and passed separately against PostgreSQL 17.
- Frontend tests: 37 passed.
- TypeScript check: passed.
- Vite production build: passed.
- Add-on patch dry run: `git apply --no-index --check` passed against an archive of commit
  `85a25de`.

## Deployment boundary

No hosted database was provisioned and no production migration was run. Preview and Production
still require an approved managed PostgreSQL provider, TLS-enabled `DATABASE_URL`, backup/retention
decisions, migration, controlled ingestion, and live Preview verification.
