# Mentor Approval Implementation Verification

Date: 2026-08-08

## Decision recorded

The mentor accepted the CC BY-NC-SA 3.0 IGO licence for the registered WHO Global Health
Estimates, WHO STEPS, and WHO health-guideline candidate sets.

Approval records the licence decision. It does not activate a health feature without the verified
local snapshot, checksum, schema, and feature-specific rule or recommendation content required by
`backend/datasets/README.md`.

## Implemented scope

- Changed the three source entries from `pending_mentor_approval` to `approved`.
- Kept their runtime state closed as `snapshot_missing` until the remaining evidence conditions are
  completed.
- Removed internal feature-readiness objects from `AssessmentResponse`.
- Restricted `/api/sources` to active attribution fields; inactive inventory and runtime diagnostics
  remain internal to the registry.
- Removed the unavailable-evidence panel and mentor-approval copy from the public journey.
- Kept lifestyle observations and health recommendations empty rather than generating unsupported
  claims.

## Verification

- Backend: `uv sync --locked`, Ruff check, Ruff format check, and 40 pytest tests passed.
- Frontend: `npm install`, 32 Vitest tests, TypeScript check, and production build passed.
- Live API: `/api/sources` returned only the active OpenDOSM attribution fields, and
  `/api/assessment` returned no internal `unavailable_features` field.
- Browser: completed the assessment through the local React and FastAPI services. The health-context
  screen showed the verified OpenDOSM population result, a neutral lifestyle empty state, no mentor
  or unavailable-evidence panel, and a working transition to the action screen.
