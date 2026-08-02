# Findings and Decisions

## Requirements

- Malaysian adults aged 40–60 inclusive.
- Inputs: age, dataset-compatible sex, tobacco use, alcohol pattern, physical activity, fruit/vegetable intake, and sugary-drink frequency.
- No clinical history, location, ethnicity, income, savings, or debt in this prototype.
- General mortality population context must be visually separate from lifestyle observations.
- Never show a diagnosis, personal disease probability, life expectancy, combined health score, or “highest risk” ranking.
- Show all evidence-supported lifestyle flags separately and let the user choose the first action.
- Savings are limited to tobacco products, alcohol, and sugary drinks that the user reports using.
- Savings inputs are current weekly spend, target weekly spend, and healthier replacement spend.
- Weekly net savings = current − target − replacement; monthly = weekly × 52 ÷ 12; annual = weekly × 52.
- Show negative net savings as an additional investment, not as savings.
- Save one active goal in browser storage with no account or backend persistence.
- English only for the MVP, with strings structured for later Bahasa Malaysia translation.
- No scraping. Calculation data must come from openly licensed official APIs or direct downloads and be committed as versioned snapshots.

## Research Findings

- The repository began as a documentation-only project and therefore has no legacy application structure to preserve.
- The OpenDOSM general death dataset is eligible under CC BY 4.0 for general population context.
- The official OpenDOSM catalogue reports the dataset as current through 2024, last updated 16 October 2025, with 2024 all-age overall crude death rates of 5.3 per 1,000 for females and 6.4 per 1,000 for males.
- The verified direct CSV snapshot contains 525 data rows and has SHA-256 `3e797f3257057678a59f1dc1cce0dcec4d0f4579030a88aee019b3b9b8e90dde`.
- WHO tobacco-use indicator `75DDA77` and alcohol indicator `EE6F72A` are explicit CC BY 4.0 population-context candidates. Their official direct CSV endpoints are inventoried but not snapshotted or enabled.
- WHO GHE, STEPS, and several health-guideline sources use CC BY-NC-SA 3.0 IGO and remain mentor-gated for this course project.
- Missing, unapproved, or checksum-invalid source data must disable its dependent feature visibly.

## Technical Decisions

| Decision | Rationale |
|----------|-----------|
| Monorepo-style `frontend/` and `backend/` directories | Allows teammates to work independently without scattered application files. |
| Stateless backend calculation services | All persistence is local to the browser for this MVP. |
| Approved `/api` endpoints | Matches the reviewed specification; API versioning is deferred until a breaking change requires it. |
| Committed source manifest and raw snapshot directory | Makes provenance and licence status reviewable. |
| Vite development proxy to FastAPI | Keeps local development simple while retaining a clean API boundary. |
| FastAPI serves the compiled frontend in production | Avoids introducing Cloudflare or a second hosting platform now. |
| `uv` with a committed lockfile | Makes Python setup, execution, and dependency resolution reproducible for the team. |
| Ruff for Python linting and formatting | Uses one fast, explicit quality gate configured in `pyproject.toml`. |
| Plain CSS and small React components | Keeps the prototype lightweight and easy for a student team to modify. |

## Issues Encountered

| Issue | Resolution |
|-------|------------|
| The code graph index is stale after the initial documentation commit. | Re-index once source files exist; use live Git and filesystem state until then. |
| Some desirable WHO datasets have unresolved course-use licence suitability. | Mark them `pending_mentor_approval` and disable dependent features. |

## Resources

- Product design: `docs/superpowers/specs/2026-08-02-middle-age-health-action-design.md`
- Visual prototype: `docs/prototypes/middle-age-health-action-mentor-prototype.html`
- Local run contract: `localtesting.md`
- Planned source registry: `backend/datasets/sources.json`
- OpenDOSM catalogue: `https://open.dosm.gov.my/data-catalogue/deaths_sex_ethnic`
- OpenDOSM official CSV: `https://storage.dosm.gov.my/demography/death_sex_ethnic.csv`
- WHO tobacco-use indicator: `https://data.who.int/indicators/i/847662C/75DDA77`
- WHO alcohol indicator: `https://data.who.int/indicators/i/EF38E6A/EE6F72A`
- Local verification evidence: `docs/verification/2026-08-02-local-prototype-review.md`

## Visual/Browser Findings

- The approved prototype uses a mobile-first energetic palette: lime, coral, dark olive, and cream.
- The flow is linear and intentionally small: Welcome, About You, Health Context, Choose Action, Savings + Goal.
- Savings are a motivation layer after action choice, not a health-risk ranking mechanism.
- OpenDOSM context must say “all-age crude population rate” and must not imply an age-specific or personal risk estimate.
