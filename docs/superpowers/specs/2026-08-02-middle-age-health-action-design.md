# Middle-Age Health Action MVP Design

Date: 2026-08-02

Status: approved and implemented baseline

Current durable authorities: root `PRODUCT.md` for product behaviour, `ARCHITECTURE.md` for technical structure, `DESIGN.md` for UI, and `backend/datasets/README.md` for evidence governance. This dated specification remains the detailed requirements, course-mapping, and decision-rationale record.

Working title: Middle-Age Health Action

## 1. Purpose

Build a simple mobile-first web application for Malaysians aged 40-60 that:

1. collects demographic and lifestyle information;
2. explains relevant Malaysian mortality context without claiming a personal disease probability;
3. shows every evidence-supported lifestyle area that needs attention;
4. lets the user choose one realistic first action;
5. calculates direct savings from changing one separate spending-linked behaviour; and
6. stores one active health goal on the same browser.

The financial feature motivates action. It does not replace the health-risk and mortality interpretation required by the project epics.

## 2. Controlling requirements

This design is based on:

- `Epics, User Stories and DOD.pdf`, especially Epic 1.0, User Stories 1.1-1.2, Epic 2.0, and User Stories 2.1-2.2;
- `Problem Statement.pdf`, which targets Malaysians aged 40-60 and requires personalised, actionable interpretation of mortality data; and
- `FIT5120 Onboarding Specification and Guidelines 2026 S2 V 1.1.pdf`, which requires a list of open datasets, a planned ERD, customer-facing insights, a high-level prototype, system diagrams, code-quality controls, and a security plan.

## 3. Approved product decisions

### 3.1 Audience and inputs

- Audience: Malaysians aged 40-60 inclusive.
- Demographics: age and the sex category required by the selected mortality dataset.
- No state, ethnicity, gender identity, salary, savings, debt, medical history, medication, BMI, blood pressure, or other clinical measurements.
- Lifestyle areas:
  - tobacco use;
  - alcohol pattern;
  - physical activity;
  - fruit and vegetable intake; and
  - sugary-drink frequency.
- English-only MVP, with interface strings isolated so Bahasa Malaysia can be added later.

### 3.2 Health interpretation

- Population mortality context and personal lifestyle responses are distinct outputs.
- The application never displays a personal disease probability, diagnosis, life-expectancy change, or health score.
- The application never ranks lifestyle areas as the user's "highest risk" because no eligible model was found that supports such ranking.
- All evidence-supported flags are shown separately. The user chooses the first action.
- Each flag provides one action, two or three practical steps, a short explanation, and a visible evidence source.
- Sugary-drink frequency can drive the savings scenario, but it does not receive a health threshold unless an eligible openly licensed source is registered.

### 3.3 Direct behaviour savings

- Fixed spending behaviours: tobacco products, alcohol, and sugary drinks.
- Only behaviours reported as currently used are offered.
- Health-action selection and savings-behaviour selection are independent. The application does not alter health information to produce a positive financial result.
- The user enters three weekly RM values:
  - current spending;
  - target post-change spending; and
  - healthier-replacement cost.
- The application shows gross savings, replacement cost, and net savings separately.
- It projects weekly, monthly, and annual amounts without investment returns.
- A negative net result is labelled as an additional investment in the healthier action.

Calculation contract:

```text
gross_weekly = current_weekly - target_weekly
net_weekly = gross_weekly - replacement_weekly
monthly = weekly * 52 / 12
annual = weekly * 52
```

Validation contract:

- all monetary inputs are finite RM amounts greater than or equal to zero;
- values accept at most two decimal places;
- target weekly spending cannot exceed current weekly spending in a reduction scenario; and
- replacement spending may exceed gross savings.

### 3.4 Goal setting

- One active goal only.
- Goal fields: chosen action, weekly behavioural target, target date, and projected savings snapshot.
- Stored in browser `localStorage` with a schema version.
- Raw assessment answers are not stored after the session.
- No accounts, database, cross-device synchronisation, progress history, or simultaneous goals.

## 4. User journey

### Screen 1 - Welcome

- Explain the value proposition: health context, practical action, and direct savings.
- State that results are population context and lifestyle guidance, not diagnosis.
- Link to method, sources, and licences.

### Screen 2 - About you

- Collect age and dataset-compatible sex.
- Collect the five lifestyle areas through a short guided form.
- Explain why each required field is requested.
- Validate before continuing.

### Screen 3 - Health context

- Show mortality context only when its source is enabled in the source registry.
- Show every evidence-supported lifestyle flag separately.
- If a required source is disabled or unavailable, show a neutral unavailable-state card; never substitute a fabricated value.
- Link every enabled result to its method and source.

### Screen 4 - Choose action

- Let the user choose one flagged area.
- Show one action, two or three steps, an explanation, and evidence.
- Separately offer eligible spending-linked behaviours for the savings calculator.

### Screen 5 - Savings and goal

- Collect the three weekly RM values.
- Show gross, replacement, and net figures for weekly, monthly, and annual periods.
- Save one active goal on the device.
- Clearly state that the projection excludes investment returns, medical costs, productivity, and guaranteed outcomes.

## 5. Visual direction

- Mobile-first responsive interface.
- Energetic lime, coral, dark olive, and warm cream palette.
- Large typography, strong hierarchy, keyboard accessibility, and touch targets of at least 44 by 44 CSS pixels.
- Financial motivation is prominent, but evidence and limitations remain visible.
- No points, badges, health scores, "unlock" mechanics, or language implying guaranteed health outcomes.
- Target WCAG 2.2 AA contrast and interaction behaviour.

The approved mentor prototype is stored at `docs/prototypes/middle-age-health-action-mentor-prototype.html`.

## 6. Technical architecture

### 6.1 Stack

- Frontend: React, Vite, and TypeScript.
- Backend: FastAPI and Python.
- Persistence: browser `localStorage` for one goal.
- Dataset storage: versioned CSV, Parquet, or JSON snapshots obtained through official APIs or direct downloads.
- Production packaging: FastAPI serves the compiled React assets as one deployable application.
- Local development: Vite proxies `/api` to FastAPI.

### 6.2 Repository structure

```text
frontend/
  src/
    components/
    features/
      assessment/
      health-context/
      recommendations/
      savings/
      goals/
    services/
  tests/
backend/
  app/
    api/
    models/
    services/
    data/
  datasets/
    raw/
    processed/
    sources.json
  tests/
docs/
  prototypes/
  superpowers/specs/
localtesting.md
```

Application code must not be placed in `.superpowers/`; that directory is temporary brainstorming state and is ignored by Git.

### 6.3 Component responsibilities

Frontend responsibilities:

- screen navigation and progress;
- accessible forms and inline validation feedback;
- health-context, recommendation, and savings presentation;
- goal storage and recovery from `localStorage`; and
- English message catalogue prepared for future translation.

Backend responsibilities:

- authoritative request validation;
- evidence-rule evaluation;
- recommendation lookup;
- dataset registry and snapshot access;
- savings calculations; and
- structured, source-aware responses.

## 7. API contracts

### `GET /api/health`

Returns service status and application version.

### `GET /api/sources`

Returns each source's publisher, URL, licence, data date, retrieval date, checksum, enabled features, and approval status.

### `POST /api/assessment`

Accepts demographic and lifestyle inputs. Returns:

- eligible population context when its source is enabled;
- all enabled lifestyle flags;
- recommendation summaries;
- source identifiers and limitations; and
- unavailable-feature explanations for disabled sources.

It does not store the request or response.

### `POST /api/savings`

Accepts the selected spending behaviour and three weekly amounts. Returns gross, replacement, and net figures for weekly, monthly, and annual periods plus the correct positive-savings or additional-investment label.

## 8. Open-data governance

### 8.1 Non-negotiable rules

- No web scraping.
- External calculation data must have an explicit reusable licence.
- Data is acquired only through an official API or direct file download.
- Each snapshot is versioned and checksummed.
- Runtime requests do not depend on third-party data services.
- Updating a snapshot is a controlled developer task with provenance review.
- A feature remains disabled unless every source it requires is approved in `sources.json`.

Required source-manifest fields:

```text
id, title, publisher, landingPageUrl, downloadUrl, licence,
dataAsOf, retrievedAt, sha256, enabledFeatures, approvalStatus
```

### 8.2 Eligible sources already identified

- OpenDOSM annual deaths by sex and ethnicity: explicit CC BY 4.0; supports general Malaysian mortality context but not age-specific causes.
- WHO smoking indicator direct CSV: CC BY 4.0; supports Malaysian population context only.
- WHO alcohol indicator direct CSV: CC BY 4.0; supports Malaysian population context only.

### 8.3 External approval gate

WHO Global Health Estimates, WHO STEPS, and relevant WHO health guidelines use CC BY-NC-SA 3.0 IGO terms. They may be enabled only after the mentor confirms that this licence is accepted for the non-commercial student prototype.

Until approval:

- age-and-sex cause-of-death context remains disabled;
- dependent lifestyle thresholds and recommendations remain disabled; and
- the interface explains the unavailable feature without inventing values.

If the licence is rejected, Epic 1.2 scope must be revised with the mentor because no machine-readable, explicitly unrestricted source was found for Malaysian cause-of-death rankings by age and sex.

### 8.4 Excluded sources

- DOSM's detailed cause-of-death workbook until an explicit reuse licence is confirmed.
- NHMS reports and Malaysian Dietary Guidelines where no eligible open reuse licence was established.
- HTML pages as data feeds.
- User-derived or model-generated health claims without a registered evidence source.

## 9. Conceptual data model

No server database is used in the MVP. This ERD defines the API and snapshot relationships requested by the course specification.

```mermaid
erDiagram
    DATASET_SOURCE ||--o{ MORTALITY_OBSERVATION : provides
    DATASET_SOURCE ||--o{ EVIDENCE_RULE : supports
    EVIDENCE_RULE ||--|| RECOMMENDATION : maps_to
    ASSESSMENT_INPUT ||--o{ LIFESTYLE_FLAG : produces
    LIFESTYLE_FLAG }o--|| EVIDENCE_RULE : cites
    ASSESSMENT_INPUT ||--o| SAVINGS_SCENARIO : informs
    SAVINGS_SCENARIO ||--o| LOCAL_GOAL : snapshots

    DATASET_SOURCE {
      string id
      string publisher
      string licence
      date data_as_of
      string checksum
      string approval_status
    }
    MORTALITY_OBSERVATION {
      string source_id
      string cohort_dimension
      decimal value
      string unit
    }
    EVIDENCE_RULE {
      string id
      string lifestyle_area
      string operator
      decimal threshold
      string source_id
    }
    RECOMMENDATION {
      string id
      string action
      string steps
      string explanation
    }
    ASSESSMENT_INPUT {
      int age
      string dataset_sex
      json lifestyle_answers
    }
    LIFESTYLE_FLAG {
      string area
      string rule_id
      string explanation
    }
    SAVINGS_SCENARIO {
      string behaviour
      decimal current_weekly
      decimal target_weekly
      decimal replacement_weekly
    }
    LOCAL_GOAL {
      int schema_version
      string action_id
      string weekly_target
      date target_date
      json savings_snapshot
    }
```

## 10. Error and edge-case handling

- Age outside 40-60: explain the prototype's audience and prevent assessment submission.
- Missing or invalid input: show field-level feedback and preserve valid answers.
- No lifestyle flags: show maintenance guidance and allow the user to skip directly to savings or finish.
- No eligible spending behaviour: allow completion without a savings projection.
- Disabled or corrupt dataset: return a structured unavailable status and show a neutral card.
- Backend unavailable: preserve the current form state in memory and offer retry.
- `localStorage` unavailable or full: show the goal but state that it was not saved.
- Source mismatch or checksum failure: fail closed; do not load the snapshot.
- Negative net savings: label as additional investment, not failure.

## 11. Privacy and security

- No account, database, analytics tracker, advertising SDK, or third-party health-data submission.
- Raw assessment answers are processed in memory and are not persisted.
- Only the selected goal and savings snapshot are stored locally.
- Backend logs route, status, timing, and request ID; it must not log assessment or financial request bodies.
- Strict request schemas reject extra fields and malformed numeric values.
- Security headers, dependency scanning, secret scanning, and input fuzz tests are part of implementation quality controls.
- The product must consistently describe itself as an educational health-awareness tool.

## 12. Testing and Definition of Done evidence

Backend tests:

- demographic and lifestyle validation boundaries;
- every evidence-rule boundary and disabled-source path;
- savings formula and decimal rounding;
- negative-net labelling;
- source checksum and approval gates; and
- API response schemas.

Frontend tests:

- required fields and inline errors;
- five-screen navigation and back behaviour;
- separated mortality, lifestyle, and financial sections;
- unavailable-source presentation;
- single-goal save, reload, replace, and storage-failure behaviour;
- keyboard navigation, focus order, labels, contrast, and reduced motion; and
- English message-catalogue coverage.

End-to-end evidence:

- valid journey from Welcome through saved goal;
- invalid and incomplete submission;
- no-flag and no-savings paths;
- source-disabled path; and
- negative net-savings path.

The project is not "done" until test results, screenshots, data-source inventory, licence evidence, Leankit status, and mentor approval are recorded.

## 13. Local review and delivery

`localtesting.md` is the controlling runbook for starting both services, reviewing URLs, running automated tests, and checking occupied ports.

Initial deployment target after local verification:

- one FastAPI service serving the compiled React frontend;
- no PostgreSQL; and
- no Cloudflare dependency.

Free hosting may be used for demonstration, but the local runbook remains the reliable review path when a free service is asleep or unavailable.

## 14. Deferred scope

The following require a future design cycle:

- potential healthcare costs avoided;
- productivity or income preserved;
- combined financial views;
- investment-return projections;
- user accounts and PostgreSQL;
- progress history and multiple goals;
- Bahasa Malaysia; and
- clinical risk models.

Future financial categories must remain separate and must never be combined into a single headline figure without a separately approved evidence model.
