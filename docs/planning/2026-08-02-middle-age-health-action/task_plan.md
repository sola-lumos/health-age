# Task Plan: Middle-Age Health Action MVP

## Goal

Build and verify the approved mobile-first React and FastAPI prototype that gives Malaysian adults aged 40–60 evidence-gated lifestyle context, lets them choose one action, calculates direct behaviour savings, and stores one active goal locally.

## Current Phase

Complete

## Phases

### Phase 1: Requirements and discovery

- [x] Review the project PDFs and repository state.
- [x] Resolve audience, inputs, outputs, calculations, privacy, and licence boundaries.
- [x] Obtain approval for the visual prototype and written design.
- [x] Record findings in `findings.md`.
- **Status:** complete

### Phase 2: Technical plan and scaffold

- [x] Fix the MVP architecture and API boundary.
- [x] Create clean `frontend/` and `backend/` workspaces.
- [x] Add reproducible dependency and environment files.
- [x] Add an openly licensed source registry with explicit feature gates.
- **Status:** complete

### Phase 3: Backend implementation

- [x] Implement health, source, assessment, and savings endpoints.
- [x] Keep health guidance unavailable when its source licence is not approved.
- [x] Parse only committed, versioned open-data snapshots.
- [x] Add formula, validation, source-gate, and API tests.
- **Status:** complete

### Phase 4: Frontend implementation

- [x] Implement the five-screen guided flow in React and TypeScript.
- [x] Separate mortality context, lifestyle flags, action choice, and savings.
- [x] Store only one active goal in browser `localStorage`.
- [x] Add accessible responsive styling and focused component tests.
- **Status:** complete

### Phase 5: Integration and verification

- [x] Install dependencies and run backend tests.
- [x] Run frontend tests, type checking, and production build.
- [x] Exercise the API and integrated UI on localhost.
- [x] Verify disabled-source messaging and savings edge cases.
- [x] Complete code review and final regression run.
- **Status:** complete

### Phase 6: Team handoff

- [x] Update `localtesting.md` with executable commands.
- [x] Record test evidence, screenshots, and remaining mentor-gated data gaps.
- [x] Review the final repository layout for teammate ownership.
- **Status:** complete

## Key Questions

1. Can the MVP remain useful while WHO CC BY-NC-SA sources are mentor-gated? Yes: direct savings, local goal storage, general openly licensed context, and transparent unavailable-state cards remain usable; affected personalised guidance stays disabled.
2. Is a hosted database required? No. One active goal is intentionally stored in `localStorage`; PostgreSQL and Cloudflare are deferred.
3. Can external data be fetched at request time? No. Calculation data must be an approved, versioned local snapshot with provenance and checksum.

## Decisions Made

| Decision | Rationale |
|----------|-----------|
| React + Vite + TypeScript in `frontend/` | Small, familiar team boundary with fast local iteration. |
| FastAPI + Python in `backend/` | Clear typed calculation/data boundary suited to future data work. |
| `uv.lock` and `pyproject.toml` own Python dependencies | Gives teammates one reproducible setup and execution path without duplicate requirements files. |
| Ruff is the Python lint and format gate | Keeps backend style and imports consistent with one fast tool. |
| No database or authentication | The approved MVP stores one non-clinical goal locally and does not need accounts. |
| Source registry controls feature availability | Prevents accidental use of unapproved or missing datasets. |
| No risk score, diagnosis, or personal probability | The available data cannot support those claims safely or honestly. |
| Gross and net savings shown separately | Makes replacement spending visible and keeps the calculation auditable. |
| English copy in a central catalogue | Preserves a clean path to future Bahasa Malaysia translation. |

## Errors Encountered

| Error | Attempt | Resolution |
|-------|---------|------------|
| Code index still referenced the deleted `testing.md` | 1 | Treat the live checkout as authoritative and re-index after implementation. |
| Backend dependency install could not resolve DNS in the sandbox | 1 | Re-ran the pinned install with approved network access; installation succeeded. |
| Frontend test setup referenced Vitest globals without imports | 1 | Reported the failing targeted test to the frontend implementer for correction. |
| Node 26 exposed no usable `window.localStorage` in the Vitest jsdom setup | 2 | Add an explicit jsdom URL or storage shim at the test boundary, then re-run. |
| Vite config rejected the Vitest `test` key during type checking | 1 | Import `defineConfig` from `vitest/config` so the test configuration is typed. |
| Source registry status was discarded by the frontend adapter | 1 | Added a typed registry response and propagated unavailable state to the welcome screen. |
| FastAPI did not serve the production build or attach request/security metadata | 1 | Added tested static mounting plus request ID, safe logging, privacy cache, and security headers. |
| Browser date automation changed the native value without updating React state | 1 | Used the input event boundary for the date field; real-browser goal persistence then passed. |
| Parallel test execution exposed delayed heading focus stealing the second input character | 1 | Focus the new screen heading synchronously with `useLayoutEffect`; the complete journey is deterministic. |
| A full-page 390 px screenshot expanded to 506 px on the savings screen | 1 | Allow grid panels to shrink and fit the four result columns at the mobile breakpoint; document and body widths now remain 390 px. |
| Sandboxed `uv` could not read its global package cache | 1 | Re-ran lock, sync, and verification with approved cache access; the committed lockfile and local environment verified cleanly. |

## Notes

- Approved product design: `docs/superpowers/specs/2026-08-02-middle-age-health-action-design.md`.
- Approved visual reference: `docs/prototypes/middle-age-health-action-mentor-prototype.html`.
- Do not introduce new product assumptions while implementing.
- Log licence or data uncertainty as a disabled feature, never a fabricated fallback.
- Final evidence: `docs/verification/2026-08-02-local-prototype-review.md`.
- Mentor acceptance and Leankit evidence remain external follow-up items; their dependent health features stay disabled.
- Automated contrast, reduced-motion, and complete message-catalogue coverage remain course-level follow-up items and are not claimed as complete.
