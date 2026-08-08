# Tobacco Health Context Implementation Plan

Date: 2026-08-08

Status: implemented and verified

Design authority: `docs/superpowers/specs/2026-08-08-tobacco-health-context-design.md`

## Public test seams

1. `POST /api/assessment` for current, former, and never tobacco answers.
2. `POST /api/assessment` with invalid tobacco-guidance and GHE evidence.
3. Step 3 rendering of the observation, associated conditions, WHO Malaysia estimate, limitation, attribution, and empty state.
4. Step 4 rendering and selection of the quit-plan action.

## Vertical slices

### 1. Current-tobacco assessment result

- Add a failing assessment API test for the approved current-tobacco result.
- Extend `backend/app/models/assessment.py` with associated conditions and population statistics.
- Add `backend/app/services/tobacco_evidence.py` with the explicit current-use rule.
- Compose the result in `backend/app/services/assessment.py`.

### 2. Verified local evidence

- Download the exact WHO tobacco-harm PDF, cessation-guideline PDF, and GHE 2021 country workbook into `backend/datasets/raw/`.
- Record direct URLs, retrieval dates, SHA-256 values, feature dependencies, and snapshot paths in `backend/datasets/sources.json`.
- Add the locked workbook-reading dependency to `backend/pyproject.toml` and `backend/uv.lock`.
- Parse the PDFs, validate source-specific content, and validate the exact GHE workbook dimensions
  and approved source value before enabling results.
- Add API tests for former/never answers, checksum failure, and incompatible snapshot failure.

### 3. Step 3 presentation

- Add failing component tests in `frontend/src/features/health-context/HealthContextScreen.test.tsx`.
- Synchronise `frontend/src/types.ts` with the API response.
- Simplify Step 3 copy in `frontend/src/content/en.ts`.
- Render associated conditions and the WHO estimate separately in `frontend/src/features/health-context/HealthContextScreen.tsx`.
- Add the smallest required styles in `frontend/src/App.scss`.

### 4. Step 4 action

- Add a failing public-journey test in `frontend/src/App.test.tsx`.
- Render and select the existing recommendation DTO in `frontend/src/features/recommendations/ChooseActionScreen.tsx`.
- Keep the health action separate from tobacco-product savings.

### 5. Durable contracts and verification

- Update `PRODUCT.md`, `ARCHITECTURE.md`, `DESIGN.md`, and `backend/datasets/README.md`.
- Run targeted tests after each slice.
- Run locked backend sync, Ruff, the full backend suite, frontend install, full frontend tests, typecheck, and build.
- Review the current-use, former-use, never-use, and statistic-unavailable flows in the browser.
- Record dated verification in `docs/verification/`.
