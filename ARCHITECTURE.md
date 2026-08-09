# MAHA — Middle Age Health Action Architecture Contract

Status: current teammate-facing technical authority

Last updated: 2026-08-08

## Purpose and authority

This file defines the deployed system shape, module interfaces and seams, cross-tier change procedure, persistence implementation, evidence integration, and privacy and security controls.

Use `PRODUCT.md` for product behaviour, `DESIGN.md` for presentation, `backend/datasets/README.md` for evidence activation and snapshot governance, and `localtesting.md` for operational commands. The approved dated specification at `docs/superpowers/specs/2026-08-02-middle-age-health-action-design.md` remains the detailed requirements and decision-rationale baseline.

Do not put temporary plans, test counts, implementation diary entries, or selector-level UI rules in this file.

## System shape

```mermaid
flowchart LR
    User["User"] --> Journey["React journey module"]
    Journey --> Http["Typed HTTP adapter"]
    Http --> Routes["FastAPI route interfaces"]
    Routes --> Assessment["Assessment module"]
    Routes --> Savings["Savings module"]
    Routes --> Trends["Population-trends module"]
    Assessment --> Registry["Evidence registry module"]
    Assessment --> Mortality["Mortality-context module"]
    Mortality --> Repository["Mortality repository"]
    Repository --> Postgres["PostgreSQL governed datasets"]
    Trends --> Registry
    Registry --> Snapshots["Versioned local snapshots"]
    Journey --> Goal["Goal-storage module"]
    Goal --> Browser["Browser Storage adapter"]
```

## Stack and runtime topology

- Frontend: React, Vite, and TypeScript.
- Backend: FastAPI, Python, strict Pydantic models, `uv`, and Ruff.
- Local development: Vite proxies `/api` to FastAPI.
- Local production package: one FastAPI process serves the compiled React application and API.
- Vercel production: one same-origin FastAPI function serves the compiled React application and
  the existing API routes.
- Goal persistence: browser `localStorage` only.
- Governed dataset persistence: PostgreSQL through SQLAlchemy repositories and Alembic migrations.
- Evidence storage: versioned local CSV, Parquet, JSON, PDF, or XLSX snapshots obtained through official APIs or direct downloads.

PostgreSQL is limited to public dataset provenance, versions, quality results, ingestion runs,
feature links, governed evidence rules and recommendations, and cleaned observations. It never stores assessment answers, financial inputs, or
browser goals. Cloudflare, accounts, analytics, and runtime third-party data calls are not part of
the current architecture.

## Vercel deployment boundary

`backend/` is the Vercel project root. `backend/app/app.py` is a deployment adapter that exports
the authoritative `app.main:app` instance; it does not create a second application. The build
command in `backend/pyproject.toml` installs the locked frontend dependencies and builds Vite into
`backend/frontend_dist/`. The FastAPI application mounts that deployment bundle at `/`, while
retaining `frontend/dist/` as the local production-build fallback. The existing API paths remain
on the same deployment domain. The deployment bundle deliberately avoids Vercel's reserved
top-level `public/` directory so it remains inside the Python function bundle.

The browser continues to call relative `/api/*` paths. Preview and Production deployments
therefore contain matching frontend and backend revisions without a cross-origin API base URL.
Vercel must include source files outside the project root so the build can read `frontend/`, and it
must not skip deployments based only on changes under `backend/`.

The Git integration creates Preview deployments for non-production branches. `main` is the
Production branch. The deployment adds no persistence or external runtime-data dependency, and
the versioned evidence snapshots remain inside the FastAPI function bundle.

Deployment threat model:

- the public boundary is the static application plus the existing validated FastAPI routes;
- the function filesystem and bundled, checksum-verified evidence snapshots are read-only at
  runtime, and no user-upload or arbitrary-file path enters the PDF or workbook parsers;
- assessment and savings inputs remain untrusted, schema-validated, session-only data;
- `DATABASE_URL` is the only database runtime secret and must use a TLS-enabled pooled endpoint in hosted environments; and
- Vercel and FastAPI apply the same content-security, frame, referrer, permissions, and
  content-type policy to browser and API responses, while FastAPI keeps request identifiers and
  no-store API caching.

Rollout requires a successful branch Preview, the automated checks in `localtesting.md`, and the
full browser journey before merge to `main`. There is no data migration because the deployment
adds no persistence. A failed build leaves the previous Production deployment active. Runtime
recovery uses Vercel rollback or a Git revert followed by automatic redeployment; no application
data needs restoration. Operational checks use GET requests to `/`, `/api/health`, and
`/api/sources`, the browser journey, and Vercel build and function logs.

## Module interfaces and seams

A module should hide substantial behaviour behind a small interface. Tests and callers cross the same seam. Do not introduce a port or adapter merely because a folder exists; one adapter is a hypothetical seam, while two real adapters justify one.

| Module | Interface | Implementation and seam rules |
| --- | --- | --- |
| Client journey | Five screen states, named transitions, and screen events | `frontend/src/features/journey/useJourneyController.ts` owns session coordination. `frontend/src/App.tsx` only selects screens and wires typed props. Domain calculations do not belong in either layer. |
| Assessment form | Draft validation and `AssessmentRequest` conversion | `frontend/src/features/assessment/assessmentForm.ts` keeps string drafts separate from the cross-tier request. `AboutYouScreen` owns fields, errors, and invalid-field focus. |
| Savings and goal screen | Calculator result and goal composition | `SavingsCalculator` owns money drafts and API request state; `GoalForm` owns goal validation and browser-save status; `SavingsGoalScreen` composes them. Savings arithmetic remains backend-only. |
| Feature screens | User events and renderable typed state | `frontend/src/features/` owns screen-specific presentation and local form state. Reusable presentation belongs in shared modules governed by `DESIGN.md`. |
| HTTP access | `getSources`, `fetchPopulationTrends`, `submitAssessment`, and `calculateSavings` | `frontend/src/services/api.ts` is the browser adapter at the `/api` seam. Source and population-trend responses return active attribution fields only, never the internal registry inventory or readiness state. Keep transport errors inside this module. The backend health route remains an operational endpoint and is not requested by the public journey. |
| Cross-tier data | JSON request and response shapes | Backend Pydantic models are authoritative. `frontend/src/types.ts` mirrors their JSON interface and changes in the same work item. |
| Assessment | `AssessmentRequest → AssessmentResponse` | `backend/app/services/assessment.py` combines population context, supported observations, matched population statistics, recommendations, and eligible savings behaviours without persistence. Internal feature-readiness records are not part of the public response. The source registry is supplied to it. |
| Tobacco evidence | Tobacco-use answer plus registry to immutable tobacco outputs | `backend/app/services/tobacco_evidence.py` owns the exact current-use trigger, fixed evidence-backed observation and quit action, parsed PDF identity/content checks, and WHO GHE workbook extraction. It is an explicit rule, not a generic inference engine. |
| Evidence registry | Active attribution listing, internal feature availability, and verified snapshot lookup | `backend/app/services/source_registry.py` hides manifest parsing, approval, path safety, snapshot existence, checksum verification, and inactive inventory entries. It fails closed. |
| Mortality context | Registry plus dataset sex to `PopulationContext` | `backend/app/services/mortality.py` owns snapshot parsing and visible limitations. Parsing details remain internal. |
| Dataset database | `MortalityRepository` plus governed ingestion commands | `backend/app/db/` hides SQLAlchemy access; `backend/app/ingestion/` validates and transactionally loads approved snapshots. With no `DATABASE_URL`, local development and tests use the checksum-gated snapshot adapter. Hosted Preview and Production must configure PostgreSQL. |
| Population trends | Registry to `PopulationTrendsResponse` | `backend/app/services/population_trends.py` derives chart series and attribution from the same approved, checksum-verified mortality snapshot. Invalid or incompatible data returns no chart response; the route exposes only a generic unavailable error. |
| Savings | `SavingsRequest → SavingsResponse` | `backend/app/services/savings.py` is a pure in-process module using decimal arithmetic and half-up cent rounding. It needs no adapter. |
| Goal persistence | Load and save `ActiveGoalV1` | `frontend/src/services/goalStorage.ts` owns version and required-core-field validation plus failure recovery. Browser `Storage` and injected test storage are the two adapters at this seam. |
| Content catalogue | Translation-ready user-facing messages | `frontend/src/content/en.ts` is the catalogue. When touching an inline literal, migrate it instead of adding another one. |
| Presentation system | Shell, field, evidence, tokens, and interaction states | Shared presentation modules, `index.scss`, and `App.scss` implement the interface defined by `DESIGN.md`. |

## Cross-tier interface changes

An API change is incomplete unless one work item updates every affected part:

1. backend Pydantic request or response model;
2. route or backend module behaviour;
3. frontend type;
4. frontend HTTP adapter and caller;
5. backend interface tests; and
6. frontend adapter or journey tests.

Strict backend models continue to reject extra fields. Do not add compatibility fallbacks for hypothetical legacy shapes.

## Evidence integration

`backend/datasets/sources.json` is the runtime source-approval and feature-gate registry. `backend/datasets/README.md` controls evidence activation and the snapshot-update procedure.

- Runtime requests never scrape websites or call third-party data providers.
- The source registry resolves an approved feature to a verified local snapshot.
- Registered paths must remain inside `backend/datasets/`.
- Missing, unapproved, corrupt, incompatible, or checksum-mismatched evidence fails closed. Population context may return a structured unavailable state; unsupported observations and recommendations are omitted.
- Assessment modules receive the registry; they do not open arbitrary source paths or invent fallbacks.
- Snapshot parsing and schema validation remain inside the data-specific module.
- The tobacco observation and quit action require both verified WHO guidance PDFs. Its matched
  Malaysia statistic additionally requires the verified GHE workbook and validates the exact sheet,
  sex, cause, country, and numeric cell before returning a value.

A dataset refresh is a controlled developer operation followed by registry, parsing, interface, and behaviour tests.

## Savings implementation

The backend savings module owns the calculation in `PRODUCT.md`. It uses `Decimal` values and half-up cent rounding and returns gross, replacement, and net figures for weekly, monthly, and annual periods.

The frontend displays returned values and labels; it does not reproduce the calculation. The backend remains stateless, so the current frontend journey restricts savings choices to behaviours returned as eligible by the assessment.

## Goal-storage implementation

`frontend/src/services/goalStorage.ts` owns the versioned `ActiveGoalV1` shape, core-field validation, browser-storage adapter, and failure recovery.

- Saving replaces the existing goal under one versioned storage key.
- Loading validates the stored version and required core fields before exposing the goal to the journey.
- Raw assessment answers never cross the goal-storage seam.
- A schema change requires an explicit new version and safe loading or migration behaviour.
- A read or write failure must not remove the current in-memory result.

## Privacy and security controls

- Assessment and financial request bodies stay in memory and out of application logs.
- Raw assessment answers are not written to browser storage or a backend store.
- Backend schemas reject unknown, malformed, and out-of-range input.
- Validation responses omit submitted values.
- API responses use privacy-aware caching, including `Cache-Control: no-store` for user-specific responses.
- Responses include a server-generated request identifier and the configured content-security, frame, referrer, permissions, and content-type headers.
- Source paths cannot escape the dataset directory.
- No analytics, account, external submission, or server-persistence adapter exists in the current system.

## Technical change routing

| Change | Required path |
| --- | --- |
| New or changed API field | Follow the complete cross-tier interface-change list in one work item. |
| New health claim, threshold, or recommendation | Obtain the product and source decision first; follow the dataset activation process; implement the source-aware backend rule, catalogue copy, UI, and enabled/disabled/corrupt/boundary tests. |
| New journey branch | Confirm the product contract; update journey state, focus, back behaviour, all relevant states, shared presentation, and tests. |
| New savings behaviour | Obtain the product decision first; preserve independence from health interpretation; update backend and frontend enums, eligibility, catalogue copy, calculation tests, and journey tests together. |
| Dataset refresh | Follow `backend/datasets/README.md`; update provenance, date, checksum, parsing expectations, and tests together. |
| Goal schema change | Version the schema, define safe loading or migration, update both storage adapters and failure tests, and keep assessment answers excluded. |
| Dependency or toolchain change | Update only the relevant manifest and lockfile, then update `localtesting.md` if commands change. Python remains `uv` plus Ruff. |
| New infrastructure or persistence | Obtain the product decision first, then define the new interface, seam, threat model, migration, recovery, and operational verification. |

## Coherent technical change checklist

Before handoff, confirm that the change:

- preserves the current product, UI, evidence, privacy, and output-separation contracts;
- keeps substantial behaviour behind a small module interface;
- changes backend and frontend interfaces together;
- keeps every health or population statement connected to approved source identifiers;
- fails closed when evidence is unavailable or corrupt;
- keeps assessment inputs session-only;
- covers relevant default, invalid, unavailable, empty, negative-net, retry, and storage-failure paths;
- passes the applicable backend, Ruff, frontend, typecheck, build, and browser checks in `localtesting.md`; and
- records dated results in `docs/verification/` rather than in a durable contract.

Update this file when an intended system shape, module interface, seam, cross-tier contract, persistence rule, evidence integration, or security control changes. Do not update it for an internal refactor that preserves those contracts.
