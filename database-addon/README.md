# MAHA PostgreSQL Database Add-on Package

This folder is the reusable PostgreSQL add-on validated against Kuan baseline commit `85a25de`.
Nothing under this folder is imported or executed by the application. The active `sola/dev`
integration uses corresponding files under `backend/`; this package is the portable copy for later
reuse, audit, and adaptation.

## Validation status

The packaged implementation has been tested with PostgreSQL 17:

- Alembic `0001` created six data-governance tables and `0002` added `evidence_rule` and
  `recommendation` to align the physical schema with Kuan's conceptual ERD;
- the controlled pipeline loaded 525 OpenDOSM mortality observations;
- the second load returned `idempotent=True`;
- the database-backed assessment integration test passed;
- download, checksum, cleaning, quality, model, and configuration tests passed;
- all 75 non-external backend tests passed, with the separately executed PostgreSQL test passing;
- all 37 frontend tests, TypeScript checking, and the production build passed; and
- Kuan's tobacco observation and **Make a quit plan** recommendation remained enabled.

## What is included

- `data-pipeline/` — acquisition, validation, cleaning, transformation, command-line execution,
  and PostgreSQL-loading pipeline.
- `database/` — database configuration, SQLAlchemy models and repositories, Alembic environment,
  and the initial PostgreSQL migration.
- `tests/` — database unit tests, PostgreSQL integration test, model/schema tests, and ingestion
  quality tests.
- `docs/` — Data Management Plan, database design, deployment runbook, and recorded verification
  evidence.
- `integration-reference/backend/pyproject.toml` and `uv.lock` — dependency reference only; merge the
  database dependencies into the current files instead of replacing them.
- `integration-reference/` — examples of the API, application startup, dataset documentation,
  dependency, Vercel, and local-testing changes required by the original integration.
- `patches/apply-to-kuan-85a25de.patch` — the complete tested integration diff for the named Kuan
  baseline. Review it before applying to a later revision.
- `patches/legacy/` — the original pre-Kuan database commits for audit only; do not apply them to
  the current application.

## Important integration rule

Do not copy this complete folder over an application or blindly apply a patch to an unrelated
revision. The current patch is designed for Kuan commit `85a25de`; later Kuan revisions require a
review of any conflicts. The package deliberately preserves recommendation, population-trend,
savings, and browser-goal behaviour.

## Fast path for the exact Kuan baseline

From a clean feature branch at commit `85a25de`:

```bash
git apply --check database-addon/patches/apply-to-kuan-85a25de.patch
git apply database-addon/patches/apply-to-kuan-85a25de.patch
cd backend
uv sync --locked
```

Then configure a non-production `DATABASE_URL`, run Alembic, ingest the approved snapshot, and run
the complete checks below. For a later baseline, follow the manual integration order instead.

## Recommended future integration order

1. Create a new feature branch from the then-current `sola/dev`.
2. Review `docs/DATA_MANAGEMENT_PLAN.md` and `docs/database-design.md`; update any decisions that
   changed since this package was created.
3. Merge the SQLAlchemy, Psycopg, and Alembic dependency entries from
   `integration-reference/backend/pyproject.toml`
   into the current backend manifest, then regenerate the lock file.
4. Copy the database, model, repository, ingestion, and Alembic modules into the active backend.
5. Reconcile the current FastAPI startup and route adapters manually. Preserve Kuan's assessment,
   recommendation, population-trend, source, and savings contracts.
6. Configure a managed PostgreSQL `DATABASE_URL` in the target environment; never commit the real
   URL or credentials.
7. Run the Alembic migration, then run the ingestion CLI against approved dataset snapshots.
8. Run database tests, the complete backend suite, the complete frontend suite, type checking, and
   the production build.
9. Deploy to a Vercel Preview first and verify the five-step journey and database-backed endpoints.
10. Record the result in a new dated verification document before promoting to Production.

## Original implementation commits

- `59cd111` — governed PostgreSQL data pipeline, schema, ingestion, tests, DMP, and deployment guide.
- `a57dfec` — follow-up user-facing wording for the database-backed mortality method.

The pre-sync implementation is also retained in the local Git branch
`sola/dev-before-kuan-sync-20260809`.
