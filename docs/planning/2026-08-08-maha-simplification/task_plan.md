# Task Plan: MAHA Simplification

## Goal

Implement the approved MAHA brand, simplified visual system, and focused frontend boundaries while
preserving the five-screen journey, backend contracts, evidence controls, savings behaviour, and
local-goal behaviour defined in
`docs/superpowers/specs/2026-08-08-maha-simplification-design.md`.

## Current Phase

Complete

## Scope controls

- Preserve the existing AgilePlace developer-tool changes already present in the worktree.
- Keep backend routes, Pydantic schemas, calculations, datasets, and source gates unchanged.
- Keep Ruff and all current verification commands.
- Do not rewrite historical dated specifications or verification evidence.
- Stage and commit only MAHA implementation and documentation files when delivery is requested.

## Phase 1: Characterization and change isolation

- [x] Re-run current frontend and backend baselines before edits.
- [x] Add or refine tests for MAHA naming and the approved five-screen behaviour.
- [x] Add pure assessment validation/request-conversion tests.
- [x] Add focused calculator and goal-form tests before extracting their implementation.
- **Status:** complete

## Phase 2: Frontend logic simplification

- [x] Introduce one journey controller with named transitions.
- [x] Reduce `App.tsx` to screen composition and typed prop wiring.
- [x] Extract pure assessment validation and request conversion from `AboutYouScreen`.
- [x] Split calculator and goal-form responsibilities from `SavingsGoalScreen`.
- [x] Preserve focus, back navigation, unavailable states, calculation clearing, and storage failure.
- **Status:** complete

## Phase 3: MAHA visual system

- [x] Update translation-ready copy and metadata to `MAHA — Middle Age Health Action`.
- [x] Implement Martian Green `#99CC33` and Dark Green `#003333` in their approved roles.
- [x] Replace the gradient, decorative hero, coral accent, hard shadows, and redundant variants.
- [x] Apply the approved spacing, radius, type-weight, panel, button, choice, and progress rules.
- [x] Preserve accessible focus, semantic status states, touch targets, and responsive containment.
- **Status:** complete

## Phase 4: Durable documentation

- [x] Update `PRODUCT.md` for the MAHA name without changing product behaviour.
- [x] Update `ARCHITECTURE.md` for the journey controller and split frontend responsibilities while
  preserving the existing AgilePlace additions.
- [x] Update `DESIGN.md` to match the implemented MAHA system exactly.
- [x] Update `README.md` while preserving the existing AgilePlace additions.
- [x] Leave `localtesting.md` unchanged by this scope because no command changed.
- [x] Add a dated MAHA verification record after checks finish.
- **Status:** complete

## Phase 5: Verification and review

- [x] Run targeted frontend tests during each extraction.
- [x] Run full frontend tests, typecheck, and production build.
- [x] Run backend Ruff and pytest checks to confirm behaviour remains unchanged.
- [x] Exercise the complete five-screen journey in a real browser at 390px and desktop width.
- [x] Verify keyboard focus, unavailable evidence, savings states, goal persistence, console output,
  and horizontal overflow.
- [x] Review the final diff for scope, stale selectors, stale naming, and accidental changes.
- **Status:** complete

## Expected implementation files

- `frontend/src/App.tsx`
- `frontend/src/App.test.tsx`
- `frontend/src/index.css`
- `frontend/src/App.css`
- `frontend/src/content/en.ts`
- `frontend/src/features/assessment/AboutYouScreen.tsx`
- `frontend/src/features/assessment/assessmentForm.ts`
- `frontend/src/features/assessment/assessmentForm.test.ts`
- `frontend/src/features/journey/useJourneyController.ts`
- `frontend/src/features/journey/useJourneyController.test.ts`
- `frontend/src/features/savings/SavingsGoalScreen.tsx`
- `frontend/src/features/savings/SavingsCalculator.tsx`
- `frontend/src/features/savings/GoalForm.tsx`
- focused tests beside the extracted savings units
- `PRODUCT.md`
- `ARCHITECTURE.md`
- `DESIGN.md`
- `README.md`
- `docs/verification/2026-08-08-maha-simplification-review.md`

The exact file list may shrink if an extraction does not reduce responsibility or improve the
documentation boundary. It must not expand into backend redesign or unrelated cleanup.

## Verification commands

```bash
cd frontend
npm test
npm run typecheck
npm run build

cd ../backend
uv run ruff check .
uv run ruff format --check .
uv run pytest
```

Use `localtesting.md` for the integrated browser journey and occupied-port checks.
