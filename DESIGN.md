# Middle-Age Health Action Design Contract

Status: current teammate-facing design contract

Last updated: 2026-08-02

## Purpose and authority

This file defines the durable product, interface, architecture, evidence, and visual rules for extending the application coherently. Read it before changing user behaviour, cross-tier interfaces, evidence handling, persistence, or reusable presentation patterns.

The approved dated specification at `docs/superpowers/specs/2026-08-02-middle-age-health-action-design.md` is the requirements baseline, course mapping, and decision-rationale record. This file is the current extension contract. Operational commands belong in `localtesting.md`; data activation belongs in `backend/datasets/sources.json`; dated results belong in `docs/verification/`.

Do not put test counts, temporary plans, or implementation diary entries in this file.

## Product contract

The application helps Malaysian adults aged 40–60 turn one health-aware choice into a concrete direct-spending projection. It is an educational awareness tool, not a clinical assessment.

These invariants require an explicit new design decision before they can change:

| Area | Invariant |
| --- | --- |
| Audience | Malaysian adults aged 40–60 inclusive. |
| Inputs | Age, dataset-compatible sex, tobacco use, alcohol frequency, physical activity, fruit and vegetable intake, and sugary-drink frequency only. |
| Output separation | Population context, lifestyle observations, recommendations, direct savings, and the local goal remain visibly distinct. |
| Health claims | Never provide a diagnosis, personal disease probability, life-expectancy change, combined health score, or “highest risk” ranking. |
| Choice | Show all enabled observations separately; the user chooses the first action. Health-action and savings-behaviour choices remain independent. |
| Savings | Offer only tobacco products, alcohol, and sugary drinks that the user reported currently using. |
| Persistence | Store one versioned goal in the current browser. Never persist raw assessment answers. |
| Infrastructure | No account, database, analytics tracker, scraping, or runtime dependency on an external data service. |
| Language | English for the prototype. New or changed user-facing copy belongs in `frontend/src/content/en.ts`. |

Avoid language such as “risk score”, “highest risk”, “return on health”, “guaranteed savings”, or “health outcome”. Prefer “population context”, “lifestyle observation”, “direct behaviour savings”, and “additional investment”.

## Experience model

The primary journey remains deliberately small:

| Step | Screen | Responsibility |
| --- | --- | --- |
| 1 | Welcome | Explain the value, limitations, evidence method, and any locally saved goal. |
| 2 | About you | Collect and validate the approved demographic and lifestyle inputs, with a reason for every field. |
| 3 | Health context | Present population context separately from lifestyle observations and show neutral unavailable states for gated evidence. |
| 4 | Choose action | Present enabled recommendations and a separate eligible savings behaviour. |
| 5 | Savings and goal | Calculate direct weekly, monthly, and annual amounts and save or replace one local goal. |

Every screen must handle its relevant loading, invalid, unavailable, empty, retry, negative-net, and storage-failure states. A disabled evidence feature must never look like a zero value or a healthy result.

## Visual and interaction contract

### Character

The interface is an energetic editorial health-awareness tool. It should feel direct, optimistic, and practical without looking clinical, financial-institutional, or gamified.

Preserve these visual roles:

| Role | Existing token or pattern |
| --- | --- |
| Primary text and strong borders | Dark olive `--ink` |
| Secondary text | `--ink-soft` and `--muted` |
| Canvas and surfaces | Warm cream, `--cream`, and `--paper` |
| Context and secondary emphasis | Lime and `--lime-soft` |
| Primary action | Coral `--coral` with dark text and a hard offset shadow |
| Evidence unavailable or caution | Amber surface and `--amber-line` |
| Validation error | `--error` and `--error-soft` |
| Positive confirmation | `--success` |

`frontend/src/index.css` is the executable source for colour tokens and global accessibility behaviour. `frontend/src/App.css` is the executable source for layout and reusable presentation patterns. Change the tokens there rather than copying colour values into new modules.

Use large compact headings, uppercase eyebrow labels, numbered section markers, square or lightly rounded geometry, strong borders, and restrained decoration. Financial motivation may be prominent, but source, method, limitation, and unavailable information must remain adjacent to the result they qualify.

### Layout and responsiveness

- Design mobile-first from 320 CSS pixels.
- Treat 390 pixels as the standard review width.
- Use the existing 460, 640, and 900 pixel responsive behaviours before adding another breakpoint.
- Keep the existing 1180 pixel shell maximum.
- Never create horizontal page overflow.
- Preserve a clear order: eyebrow, heading, introduction, content regions, then screen actions.

### Reusable presentation patterns

Extend existing modules and styles before inventing a parallel pattern:

- `AppShell` for navigation, progress, main content, and the product limitation footer;
- `Field` for labels, hints, descriptions, errors, and accessible form relationships;
- `SourceReferences` for official evidence links;
- the existing primary, secondary, back, and text-button treatments;
- context, neutral, unavailable, choice, calculation-result, and goal cards; and
- the existing progress indicator, result table, notices, and method disclosures.

### Accessibility

- A journey must be completable by keyboard.
- Interactive targets must be at least 44 by 44 CSS pixels; principal controls are normally 48 pixels high.
- Screen changes move focus to the new screen heading.
- Keep visible `:focus-visible` treatment, semantic headings, fieldsets, legends, tables, alerts, and live regions.
- Preserve reduced-motion handling in `frontend/src/index.css`.
- Target WCAG 2.2 AA contrast and interaction behaviour.
- Review at 320, 390, tablet, and desktop widths after reusable visual changes.

## System shape

```mermaid
flowchart LR
    User["User"] --> Journey["React journey module"]
    Journey --> Http["Typed HTTP adapter"]
    Http --> Routes["FastAPI route interfaces"]
    Routes --> Assessment["Assessment module"]
    Routes --> Savings["Savings module"]
    Assessment --> Registry["Evidence registry module"]
    Assessment --> Mortality["Mortality-context module"]
    Registry --> Snapshots["Versioned local snapshots"]
    Journey --> Goal["Goal-storage module"]
    Goal --> Browser["Browser Storage adapter"]
```

Local development uses Vite with an `/api` proxy. The production package is one FastAPI process serving the compiled React application and the API. PostgreSQL and Cloudflare are not part of the current design.

## Module interfaces and seams

A module should hide substantial behaviour behind a small interface. Tests and callers should cross the same seam. Do not introduce a port or adapter merely because a folder exists; one adapter is a hypothetical seam, while two real adapters justify one.

| Module | Interface | Implementation and seam rules |
| --- | --- | --- |
| Client journey | Five screen states, transitions, and screen events | `frontend/src/App.tsx` coordinates the journey. Feature screens receive typed props. Domain calculations do not belong here. |
| Feature screens | User events and renderable typed state | `frontend/src/features/` owns screen-specific validation and presentation. Reusable form and evidence behaviour belongs in shared modules. |
| HTTP access | `getHealth`, `getSources`, `submitAssessment`, and `calculateSavings` | `frontend/src/services/api.ts` is the browser adapter at the `/api` seam. Keep transport errors inside this module. |
| Cross-tier data | JSON request and response shapes | Backend Pydantic models are authoritative validation. `frontend/src/types.ts` mirrors their JSON interface and must change in the same work item. |
| Assessment | `AssessmentRequest → AssessmentResponse` | `backend/app/services/assessment.py` combines population context, gated observations, recommendations, and eligible savings behaviours without persistence. The source registry is supplied to it. |
| Evidence registry | Source listing, feature availability, and verified snapshot lookup | `backend/app/services/source_registry.py` hides manifest validation, path safety, approval, and checksum checks behind this interface. It fails closed. |
| Mortality context | Registry plus dataset sex to `PopulationContext` | `backend/app/services/mortality.py` owns snapshot parsing and limitations. Parsing details remain internal. |
| Savings | `SavingsRequest → SavingsResponse` | `backend/app/services/savings.py` is a pure in-process module using decimal arithmetic. It needs no adapter. |
| Goal persistence | Load and save `ActiveGoalV1` | `frontend/src/services/goalStorage.ts` owns schema validation and failure recovery. Browser `Storage` and the injected test storage are the two adapters at this seam. |
| Content catalogue | Translation-ready user-facing messages | `frontend/src/content/en.ts` is the catalogue. When touching an existing inline literal, migrate it instead of adding another one. |
| Presentation system | Shell, field, evidence, tokens, and interaction states | Shared modules plus `index.css` and `App.css` form the presentation interface. Reuse it before adding variants. |

### Cross-tier interface changes

An API change is incomplete unless one change updates all affected parts:

1. backend Pydantic request or response model;
2. route or backend module behaviour;
3. frontend type;
4. frontend HTTP adapter and caller;
5. backend interface tests; and
6. frontend adapter or journey tests.

Strict backend models continue to reject extra fields. Do not add compatibility fallbacks for hypothetical legacy shapes.

## Evidence and open-data contract

`backend/datasets/sources.json` is the runtime truth for source approval and feature activation. `backend/datasets/README.md` controls the human snapshot-update procedure.

A health or population result may be enabled only when all of the following are true:

1. the source is official and has an explicit reusable licence;
2. data came from an official API or direct file download, never HTML scraping;
3. the exact snapshot is committed locally;
4. provenance, retrieval date, version or data date, and SHA-256 are registered;
5. the local path stays inside the dataset directory;
6. the checksum and expected schema validate; and
7. the source is approved for the specific feature.

Missing, pending, rejected, corrupt, incompatible, or checksum-mismatched evidence returns structured unavailability. Do not implement a fallback claim, inferred threshold, or model-generated recommendation.

Runtime requests must not call third-party data providers. Updating evidence is a controlled developer operation followed by registry and behaviour tests.

## Savings and goal contracts

The backend owns the calculation:

```text
gross_weekly = current_weekly - target_weekly
net_weekly = gross_weekly - replacement_weekly
monthly = weekly * 52 / 12
annual = weekly * 52
```

Keep gross reduction, replacement cost, and net result visible separately. A negative net is labelled “additional investment”; zero is break-even. Do not add investment returns, medical costs avoided, productivity value, or guaranteed outcomes to this module.

The browser may store one `ActiveGoalV1`, including the action, weekly target, target date, and optional savings snapshot. Saving replaces the previous goal. A storage failure must leave the result visible and explain that persistence failed.

## Privacy and security contract

- Assessment and financial request bodies stay in memory and out of logs.
- No raw assessment answers are written to local storage or a backend store.
- Backend schemas reject unknown and malformed input.
- Responses preserve request identifiers, privacy-aware caching, and security headers.
- Source paths cannot escape the dataset directory.
- New analytics, accounts, external submission, or server persistence require a new design cycle.

## Extension playbooks

| Change | Required path |
| --- | --- |
| New health claim, threshold, or recommendation | Approve the source and licence first; add the snapshot and manifest entry; implement the backend rule and source-aware response; add catalogue copy and UI; test enabled, disabled, corrupt, and boundary paths. |
| New or changed API field | Follow the complete cross-tier interface-change list above in one change. |
| New screen or journey branch | Confirm that the product contract requires it; reuse `AppShell` and presentation patterns; add catalogue copy; update progress, focus, back behaviour, empty/error states, and journey tests. |
| New visual pattern | Prove that existing shared modules and tokens cannot express it; define the reusable role here and implement it once. |
| New savings behaviour | Obtain a product decision first; preserve independence from health interpretation; update both enums, eligibility, catalogue, calculation tests, and journey tests. |
| Dataset refresh | Follow `backend/datasets/README.md`; never replace a file without updating provenance, date, checksum, registry tests, and visible limitations. |
| Goal schema change | Version the schema, define safe loading or migration, update storage adapters and failure tests, and keep assessment answers excluded. |
| Dependency or toolchain change | Update only the relevant manifest and lockfile, then update `localtesting.md` if commands change. Python remains `uv` plus Ruff. |

## Changes requiring a new design cycle

Stop and obtain a deliberate product decision before implementing:

- clinical models, personal-risk estimates, or health-score ranking;
- new financial categories or a combined financial headline;
- accounts, PostgreSQL, synchronisation, history, or multiple goals;
- Bahasa Malaysia or another locale;
- analytics, advertising, or external runtime integrations;
- scraping or a relaxation of source/licence/checksum rules; or
- a change that combines population, lifestyle, recommendation, or financial outputs.

Record unresolved choices as `TBD`; do not turn them into implementation assumptions.

## Definition of a coherent change

Before handoff, confirm that the change:

- preserves the product, evidence, privacy, and output-separation invariants;
- keeps every health claim connected to approved source identifiers;
- fails closed when evidence is unavailable or corrupt;
- keeps assessment inputs session-only;
- changes backend and frontend interfaces together;
- places new user-facing copy in the catalogue;
- reuses existing presentation tokens and modules;
- covers relevant default, invalid, unavailable, empty, negative-net, retry, and storage-failure states;
- passes the relevant backend, Ruff, frontend, typecheck, build, and browser checks in `localtesting.md`; and
- updates the appropriate durable document instead of adding status text to `AGENTS.md`.

Update this file when an intended invariant, module interface, seam, user journey, or reusable visual rule changes. Do not update it for an internal refactor that preserves those contracts.
