# MAHA Simplification Design

Date: 2026-08-08

Status: approved design, pending implementation

This design refines the implemented baseline in
`docs/superpowers/specs/2026-08-02-middle-age-health-action-design.md`. The five-screen product
journey, evidence rules, financial rules, privacy controls, and goal behaviour remain unchanged.
Current durable authority remains split across `PRODUCT.md`, `ARCHITECTURE.md`, `DESIGN.md`, and
`backend/datasets/README.md`; implementation must update those authorities where this design changes
their contracts.

## 1. Decision summary

The application brand becomes **MAHA**, short for **Middle Age Health Action**.

The approved direction keeps the existing five-screen experience while simplifying:

- the visual system;
- the frontend journey coordination;
- the assessment form boundary;
- the savings and goal screen responsibilities; and
- the documentation needed to explain those parts.

The backend API and domain modules are already small and well separated. They will not be collapsed
or redesigned merely to reduce file count.

## 2. Goals

1. Make the application easier for students, mentors, and maintainers to understand and document.
2. Give MAHA one restrained, accessible brand system using the approved green colours.
3. Preserve the five-screen journey and every current user-visible behaviour.
4. Move coordination logic out of large presentation functions.
5. Give the savings calculator and goal editor one responsibility each.
6. Remove unused visual variants, helpers, schemas, and selectors only when current usage and tests
   prove they are unnecessary.

## 3. Non-goals

This change does not:

- remove, merge, or reorder the five screens;
- change assessment questions, validation limits, or audience rules;
- change health claims, evidence availability, source approval, or dataset governance;
- change savings eligibility, formulas, rounding, labels, or projections;
- change the one-goal browser-storage contract;
- change API paths or request and response schemas;
- introduce accounts, a database, analytics, or external runtime data calls;
- remove Ruff or the existing automated checks; or
- change the separate developer-only AgilePlace adapter.

## 4. Brand and naming

### 4.1 Product name

- Primary brand: `MAHA`.
- Expanded name: `Middle Age Health Action`.
- The header uses `MAHA` with the expanded name as supporting text.
- The welcome screen, page metadata, README, and first reference in formal documentation use
  `MAHA — Middle Age Health Action`.
- Later compact references may use `MAHA` alone.
- Historical dated evidence and the implemented-baseline specification are not rewritten to imply
  that the new brand existed when those records were created.

### 4.2 Colour roles

| Role | Colour | Approved use |
| --- | --- | --- |
| Martian Green | `#99CC33` | Brand mark, progress fill, selected choices, and restrained highlights |
| Dark Green | `#003333` | Primary text, headings, primary actions, strong borders, and focus treatment |
| Neutral canvas | `#F7F9F3` | Page background only |
| Paper | `#FFFFFF` | Forms, panels, and dense reading surfaces |
| Muted text | `#526766` | Supporting copy that does not carry status |
| Structural line | `rgba(0, 51, 51, 0.18)` | Quiet panel, field, and section borders |
| Semantic colours | Existing accessible warning, error, and success families | Status communication only |

Dark Green text is used on Martian Green. White text is used on Dark Green. White text is not used
on Martian Green. Semantic states continue to use text, labels, borders, and ARIA semantics rather
than colour alone.

### 4.3 Simplified visual rules

- Remove the canvas gradient and decorative desktop hero block.
- Remove hard offset shadows and movement-based button hover effects.
- Remove coral/lime competition and screen-local accent variants.
- Use one system sans-serif family; do not add a web-font dependency.
- Limit type weights to `400`, `600`, `700`, and `800`; cap display headings at
  `clamp(2rem, 6vw, 3.5rem)`.
- Use one container treatment: white surface, light border, and restrained radius.
- Use one primary Dark Green button and one quiet secondary treatment.
- Reserve Martian Green for identity, progress, and selected state rather than large content fills.
- Keep evidence, limitations, exclusions, and unavailable reasons adjacent to the content they
  qualify.
- Keep existing touch-target, focus, reduced-motion, and no-horizontal-overflow requirements.

Implement a shared spacing scale of `4px`, `8px`, `12px`, `16px`, `24px`, `32px`, and `48px` in
`frontend/src/index.css`. Controls use an `8px` radius, containers use a `12px` radius, and only
progress tracks retain a full pill radius. Screen-local values must reuse those scales rather than
create new visual variants.

## 5. User experience contract

The journey remains:

1. Welcome;
2. About you;
3. Health context;
4. Choose action; and
5. Savings and goal.

Navigation, focus movement, back behaviour, saved-goal entry, source visibility, validation, and
screen responsibilities remain unchanged. The redesign changes presentation hierarchy, not the
meaning or order of the journey.

## 6. Frontend structure

### 6.1 Journey controller

`App.tsx` currently coordinates screen navigation, assessment submission, source bootstrap, health
status, selections, and restored goals through many independent state variables. Move that
coordination behind one journey controller owned by the frontend journey layer.

The controller owns:

- current screen;
- assessment draft and response;
- selected recommendation and savings behaviour;
- source and health bootstrap state;
- assessment request status and error;
- active local goal; and
- explicit transitions for start, submit, continue, back, view goal, and goal saved.

The controller exposes named events rather than arbitrary screen setters. Invalid transitions, such
as opening health context without an assessment response, remain impossible through its public
interface. `App.tsx` becomes a small screen composer that selects the current screen and supplies
typed props.

The controller is specific to the MAHA journey. Do not introduce a generic state-machine framework
or a reusable async abstraction for this five-screen application.

### 6.2 Assessment boundary

Keep UI draft strings separate from the backend request shape. Extract pure functions that:

1. validate the assessment draft; and
2. convert a valid draft into `AssessmentRequest`.

`AboutYouScreen` remains responsible for rendering fields, showing errors, and focusing the first
invalid control. It no longer assembles the API payload inline.

### 6.3 Savings and goal responsibilities

Split the current savings screen into three focused presentation units:

| Unit | Responsibility |
| --- | --- |
| `SavingsGoalScreen` | Compose the calculator, result, existing goal, and goal editor |
| `SavingsCalculator` | Own money draft, money validation, calculation request state, and returned result |
| `GoalForm` | Own weekly target, target date, local save result, and goal validation |

`SavingsResults` remains a presentation-only renderer. Savings arithmetic remains exclusively in
the backend. `GoalForm` continues to use the existing `goalStorage` adapter; raw assessment answers
must not enter the stored goal.

The calculator returns its latest successful savings snapshot to the composing screen so the goal
can include it. Editing any money input clears that snapshot exactly as it does now.

### 6.4 Presentation components and CSS

- Retain shared `AppShell`, `Field`, and `SourceReferences` boundaries.
- Rename visible brand copy through `frontend/src/content/en.ts`; do not scatter `MAHA` literals
  across screens.
- Consolidate buttons, fields, panels, notices, choices, progress, and result surfaces into one
  variant per semantic purpose.
- Remove a selector or component variant only after current markup and tests show it has no caller.
- Do not target an arbitrary CSS line count. The measure of success is fewer independent visual
  rules and no unused selectors.

## 7. Backend structure

The backend remains intentionally unchanged at the architecture and API-contract level:

- `GET /api/health` reports service status and version;
- `GET /api/sources` reports the evidence registry;
- `POST /api/assessment` validates and assesses the submitted profile; and
- `POST /api/savings` calculates the auditable savings projection.

FastAPI routes remain thin. Pydantic models remain authoritative. Assessment, mortality, source
registry, and savings modules remain separate because each owns a distinct rule or safety boundary.

Backend code removal is outside this change. Record any suspected unused backend code separately
rather than expanding this implementation. The source registry's path, approval, checksum, and
fail-closed controls are not optional complexity and must not be weakened.

## 8. Data flow

```text
Application start
  -> load local goal
  -> fetch health metadata and source registry

About you
  -> validate draft
  -> convert valid draft to AssessmentRequest
  -> POST /api/assessment
  -> store AssessmentResponse in the journey controller

Health context
  -> render population context, unavailable features, and sources

Choose action
  -> store selected recommendation and optional savings behaviour

Savings and goal
  -> validate money draft
  -> POST /api/savings
  -> render SavingsResponse
  -> validate goal draft
  -> save ActiveGoalV1 through goalStorage
  -> update the journey controller's active goal
```

No new persistence or cross-tier data flow is introduced.

## 9. Error and edge-case handling

- Source-registry failure remains a visible unavailable state and does not fabricate evidence.
- Health metadata failure remains non-blocking where it is non-essential to the journey.
- Invalid assessment input remains on the About You screen and focuses the first invalid control.
- Assessment request failure remains on the same screen with the current generic request error.
- Invalid savings input remains local to the calculator.
- Savings request failure does not erase previously selected actions or goals.
- Editing money after a successful calculation clears the stale calculation.
- Goal validation errors remain local to the goal form.
- Browser-storage failure still updates the in-memory goal and displays the storage error.
- Existing saved goals remain loadable under `ActiveGoalV1`; no storage migration is required.

## 10. Accessibility and responsive behaviour

- Preserve semantic headings, labelled regions, field labels, descriptions, and error relationships.
- Preserve visible `:focus-visible` treatment using Dark Green with sufficient surrounding contrast.
- Preserve programmatic focus on the active screen heading and first invalid field.
- Preserve status and alert live-region behaviour.
- Preserve 44px or 48px minimum interactive targets according to existing control roles.
- Review at 320px minimum width, 390px standard mobile width, and desktop width.
- The savings result must remain contained without page-level horizontal overflow.
- Reduced-motion users must not receive unnecessary animation.

## 11. Verification design

### 11.1 Frontend tests

- Journey-controller transition tests for start, assessment success/failure, back navigation, action
  selection, saved-goal entry, and goal update.
- Pure assessment validation and request-conversion tests.
- Calculator tests for invalid input, target above current spending, loading, API failure, successful
  calculation, and clearing stale results after editing.
- Goal-form tests for required fields, successful save, replacement, and storage failure.
- Existing end-to-end component tests continue to prove the full five-screen behaviour.
- Brand assertions cover `MAHA` and the expanded name at first use.

### 11.2 Backend tests

All existing backend interface, assessment, source, mortality, and savings tests must continue to
pass unchanged unless a test contains only renamed user-facing metadata. No backend behaviour
change is expected.

### 11.3 Browser review

Review the complete journey with real browser interaction at mobile and desktop widths. Confirm:

- MAHA naming and both approved colours;
- keyboard navigation and visible focus;
- all five progress states;
- unavailable-evidence presentation;
- assessment and savings validation;
- negative, zero, and positive savings presentation;
- goal save, replacement, storage failure, and reload persistence;
- no console errors; and
- no horizontal overflow.

Run the full backend, frontend, typecheck, build, Ruff, and dependency checks required by
`localtesting.md`.

## 12. Documentation impact

Implementation updates must keep these authorities coherent:

- `PRODUCT.md`: MAHA naming while preserving product behaviour;
- `ARCHITECTURE.md`: the journey controller and split savings/goal presentation responsibilities;
- `DESIGN.md`: the new brand, colour roles, tokens, components, and removed visual treatments;
- `frontend/src/content/en.ts`: translation-ready visible copy;
- `README.md`: MAHA project entry point;
- `localtesting.md`: only if commands or verification responsibilities change; and
- `docs/verification/`: dated automated and browser results.

The implemented-baseline specification remains historical. This specification records the approved
simplification change.

## 13. Acceptance criteria

The change is complete when:

1. every current user-visible behaviour still passes its existing test;
2. the application consistently presents `MAHA — Middle Age Health Action`;
3. Martian Green `#99CC33` and Dark Green `#003333` follow the approved roles;
4. the gradient, decorative hero, hard offset shadows, coral accent, and redundant visual variants
   are absent from the live interface;
5. `App.tsx` delegates journey coordination to one explicit controller;
6. assessment validation/conversion is pure and independently tested;
7. savings calculation and goal editing have separate component responsibilities;
8. backend routes, schemas, formulas, evidence gates, and security controls remain unchanged;
9. the complete five-screen journey passes at 390px and desktop width with keyboard operation;
10. documentation reflects the implemented MAHA system; and
11. all required automated and browser checks pass with dated evidence.
