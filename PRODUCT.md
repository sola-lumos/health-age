# MAHA — Middle Age Health Action Product Contract

Status: current teammate-facing product authority

Last updated: 2026-08-08

## Purpose and authority

This file defines who the product serves, what it does, what it must not claim, its user journey, financial rules, persistence promises, and decisions that require explicit approval.

The approved dated specification at `docs/superpowers/specs/2026-08-02-middle-age-health-action-design.md` remains the requirements baseline, course mapping, and decision-rationale record. This file is the current product contract for extending the implemented application.

Related authorities:

- `DESIGN.md` — UI styling, interaction states, responsive behaviour, and accessibility;
- `ARCHITECTURE.md` — system structure, module interfaces, storage, and security controls;
- `backend/datasets/README.md` — evidence activation, licences, and snapshot governance; and
- `localtesting.md` — setup and verification commands.

Do not put implementation diary entries, temporary plans, or dated test counts in this file.

## Product outcome

MAHA — Middle Age Health Action helps Malaysian adults aged 40–60 turn one health-aware choice into a concrete direct-spending projection. It is a simple educational awareness tool, not a clinical assessment or financial investment product.

## Product invariants

These invariants require an explicit product decision before they can change:

| Area | Invariant |
| --- | --- |
| Audience | Malaysian adults aged 40–60 inclusive. |
| Inputs | Age, dataset-compatible sex, tobacco use, alcohol frequency, physical activity, fruit and vegetable intake, and sugary-drink frequency only. |
| Output separation | Population context, lifestyle observations, recommendations, direct savings, and the local goal remain visibly distinct. |
| Health claims | Never provide a diagnosis, personal disease probability, life-expectancy change, combined health score, or “highest risk” ranking. |
| Choice | Show all enabled observations separately; the user chooses the first action. Health-action and savings-behaviour choices remain independent. |
| Savings | Offer only tobacco products, alcohol, and sugary drinks that the user reported currently using. |
| Persistence | Store one versioned goal in the current browser. Never persist raw assessment answers. |
| Infrastructure | PostgreSQL stores governed public datasets and ingestion metadata only. There are no accounts, server-persisted user inputs, analytics trackers, scraping, or runtime third-party data calls. |
| Language | English for the prototype, with copy structured for future Bahasa Malaysia translation. |

## Terminology and claims

Avoid language such as “risk score”, “highest risk”, “return on health”, “guaranteed savings”, or “health outcome”. Prefer “population context”, “lifestyle observation”, “direct behaviour savings”, “break-even”, and “additional investment”.

The application must never imply that:

- population statistics are a personal prediction;
- changing spending guarantees a health outcome;
- an unavailable evidence feature means zero risk or a healthy result; or
- a financial projection includes investment returns, avoided medical costs, or productivity value.

## Experience model

The primary journey remains deliberately small:

| Step | Screen | Responsibility |
| --- | --- | --- |
| 1 | Welcome | Explain the value, limitations, and any locally saved goal. |
| 2 | About you | Collect and validate the approved demographic and lifestyle inputs. |
| 3 | Health context | Present population context separately from any evidence-supported lifestyle observations. |
| 4 | Choose action | Present enabled recommendations and a separate eligible savings behaviour. |
| 5 | Savings and goal | Calculate direct weekly, monthly, and annual amounts and save or replace one local goal. |

Back navigation preserves the current session's answers. A returning user may open the one locally saved goal without repeating the assessment.

Every screen must handle its relevant loading, invalid, unavailable, empty, retry, negative-net, and storage-failure states. The visual treatment for these states is controlled by `DESIGN.md`.

## Health interpretation

- Population mortality context and reported lifestyle information are separate outputs.
- Every health or population statement must identify its approved evidence source and limitation.
- Show source attribution beside the health or population statement it supports; do not expose the
  internal source registry or service diagnostics in the public journey.
- Show all enabled lifestyle observations separately; do not combine or rank them.
- The user chooses one practical first action from the enabled recommendations.
- Sugary-drink frequency may enable a spending scenario, but it does not receive a health threshold without an approved source.
- If evidence is pending, rejected, missing, corrupt, or incompatible, omit the unsupported observation or recommendation instead of exposing internal readiness states or inventing a fallback claim.

The activation rules and current evidence inventory are controlled by `backend/datasets/README.md` and `backend/datasets/sources.json`.

### Current tobacco-use interpretation

When the user reports current tobacco use and the required WHO snapshots are valid, Step 3 shows one
observation explaining that tobacco can harm the heart, lungs, and blood vessels and can cause
cancer. It labels heart disease, stroke, lung disease, and cancer as associated conditions, not as
diagnoses or calculated risks.

The observation may be followed by one separately labelled WHO population estimate for ischaemic
heart-disease deaths in Malaysia in 2021. The estimate is context matched to the observation; it
must not imply that tobacco caused every recorded death or that the result predicts the user's
health. Step 4 offers **Make a quit plan** as a practical first action. Former and never users do not
receive the current-use observation, matched statistic, or quit action.

The observation and quit action require both approved tobacco-harm and cessation-guideline
snapshots. The matched statistic additionally requires the compatible Global Health Estimates
workbook. Each output fails closed according to its evidence bundle.

## Direct behaviour savings

The fixed spending behaviours are tobacco products, alcohol, and sugary drinks. Only behaviours reported as currently used are eligible.

The user enters three weekly RM amounts:

- current spending;
- target post-change spending; and
- healthier-replacement spending.

The calculation contract is:

```text
gross_weekly = current_weekly - target_weekly
net_weekly = gross_weekly - replacement_weekly
monthly = weekly * 52 / 12
annual = weekly * 52
```

The product displays gross reduction, replacement cost, and net result separately for weekly, monthly, and annual periods.

- A positive net result is labelled “net savings”.
- A zero net result is labelled “break-even”.
- A negative net result is labelled “additional investment”.
- No result includes interest, investment returns, medical costs avoided, productivity value, or guaranteed outcomes.

Validation rules:

- all amounts are finite and greater than or equal to zero;
- values accept no more than two decimal places;
- target weekly spending cannot exceed current weekly spending; and
- replacement spending may exceed gross savings.

## Goal and privacy promises

The browser may store one versioned goal containing the chosen action, weekly target, target date, and optional savings snapshot. Saving replaces the previous goal.

- Raw assessment answers stay in the current session and are never stored in PostgreSQL.
- A storage failure leaves the calculated result and goal visible for the session and explains that persistence failed.
- There are no accounts, cross-device synchronisation, progress history, or simultaneous goals.
- Assessment and financial values are not used for analytics, advertising, or external submission.

Implementation and security controls are defined in `ARCHITECTURE.md`.

## Product decisions requiring approval

Stop and obtain a deliberate product decision before implementing:

- clinical models, personal-risk estimates, or health-score ranking;
- new demographic, lifestyle, medical, or financial inputs;
- new financial categories or a combined financial headline;
- a change that combines population, lifestyle, recommendation, or financial outputs;
- accounts, persistence of user inputs or goals, synchronisation, history, or multiple goals;
- Bahasa Malaysia or another locale;
- analytics, advertising, or external runtime integrations;
- scraping or a relaxation of source, licence, snapshot, or checksum rules; or
- any change to the intended audience or five-screen journey.

Record unresolved choices as `TBD`; do not turn them into implementation assumptions.

## Product change checklist

Before handoff, confirm that the change:

- preserves the audience, inputs, claim limits, output separation, and choice independence;
- keeps every health or population statement connected to approved evidence identifiers;
- fails closed when evidence is unavailable or corrupt;
- keeps raw assessment answers session-only;
- preserves the exact savings formula, labels, exclusions, and eligibility rules;
- preserves one replaceable local goal and its storage-failure behaviour;
- updates the dated specification only when decision rationale or requirements traceability changes; and
- updates `DESIGN.md`, `ARCHITECTURE.md`, the dataset authority, and tests when the change crosses those concerns.

Update this file when an intended product invariant, journey responsibility, user-visible rule, claim limit, savings rule, goal promise, or approval gate changes.
