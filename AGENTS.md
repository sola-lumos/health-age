# Repository Agent Map

Use this file as a routing index. Read only the controlling documents relevant to the change. Do not expand this file into a full specification.

## Controlling documents

| Concern | Controlling document |
| --- | --- |
| Current product invariants, module interfaces, evidence rules, visual system, and extension rules | `DESIGN.md` |
| Original requirements, course mapping, and detailed decision rationale | `docs/superpowers/specs/2026-08-02-middle-age-health-action-design.md` |
| Local setup, execution, integration review, and verification commands | `localtesting.md` |
| Dataset provenance and controlled snapshot updates | `backend/datasets/README.md` |
| Runtime source approval and feature gates | `backend/datasets/sources.json` |
| Latest recorded evidence and unresolved gaps | `docs/verification/2026-08-02-local-prototype-review.md` |
| Short human project entry point | `README.md` |

Files under `docs/planning/` are dated execution records, not current product or design authority.

## Change routing

| Change | Start here |
| --- | --- |
| Product behaviour, architecture, or reusable interface | `DESIGN.md`, then the affected module and its tests |
| Product scope or course requirement | `DESIGN.md`, the dated approved specification, then the affected module and its tests |
| Visual design or interaction | `DESIGN.md`, `frontend/src/index.css`, `frontend/src/App.css`, and shared presentation modules |
| User-facing copy | `frontend/src/content/en.ts` |
| Frontend journey | `frontend/src/App.tsx`, `frontend/src/features/`, and `frontend/src/App.test.tsx` |
| API contract | `backend/app/models/`, `backend/app/api/routes.py`, `frontend/src/types.ts`, and `frontend/src/services/api.ts` |
| Assessment or financial behaviour | `backend/app/services/` and the matching backend interface tests |
| Dataset or evidence source | Dataset README, `sources.json`, source registry, affected data module, and source tests |
| Browser goal persistence | `frontend/src/services/goalStorage.ts` and its tests |
| Python dependency or tooling | `backend/pyproject.toml`, `backend/uv.lock`, and `localtesting.md` |
| Frontend dependency or tooling | `frontend/package.json`, `frontend/package-lock.json`, and `localtesting.md` |

## Code map

- `frontend/src/components/` — shared presentation modules.
- `frontend/src/features/` — the five journey screens.
- `frontend/src/services/` — HTTP and browser-storage adapters.
- `frontend/src/content/en.ts` — translation-ready English catalogue.
- `backend/app/api/` — FastAPI route adapters.
- `backend/app/models/` — authoritative validation and response models.
- `backend/app/services/` — assessment, evidence, mortality, and savings modules.
- `backend/datasets/` — licensed snapshots, provenance guidance, and runtime source registry.

## Working loop

1. Inspect the branch, status, diff, and relevant controlling documents before editing.
2. Preserve unfamiliar work and keep the change inside the requested scope.
3. Change the smallest suitable module interface; keep implementation detail behind it.
4. Synchronise interface consumers, adapters, tests, and durable documentation in the same change.
5. Run targeted checks, then the applicable full checks below.
6. Record dated results in `docs/verification/`, not in this map.

Do not invent product, clinical, data, or licence assumptions. Record an unresolved decision as `TBD` or ask before implementing it. Unapproved, missing, corrupt, or incompatible evidence fails closed. Never scrape websites or persist raw assessment answers.

## Required verification

Backend:

```bash
cd backend
uv sync --locked
uv run ruff check .
uv run ruff format --check .
uv run pytest
```

Frontend:

```bash
cd frontend
npm install
npm test
npm run typecheck
npm run build
```

Use `localtesting.md` for integrated browser review, dependency audits, production-package review, and occupied-port checks.

## Keep this file short

Do not add palettes, component specifications, formulas, API schemas, setup explanations, dated test counts, backlog items, or decision history here. Link to the controlling document instead.

Add a new route only when agents repeatedly cannot locate an existing source of truth. If a section starts explaining rather than routing, move that content to `DESIGN.md`, the dataset guide, the runbook, or dated verification.
