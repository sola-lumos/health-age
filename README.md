# MAHA — Middle Age Health Action

A simple educational prototype for Malaysian adults aged 40–60. MAHA keeps population context, reported lifestyle information, direct behaviour savings, and one locally stored goal visibly separate.

## Repository layout

- `AGENTS.md` — concise routing map for agents and contributors.
- `PRODUCT.md` — current audience, scope, journey, claims, savings, and goal contract.
- `ARCHITECTURE.md` — current system shape, module interfaces, persistence, and security contract.
- `DESIGN.md` — current UI styling, interaction, responsive, and accessibility contract.
- `frontend/` — React, Vite, TypeScript, UI tests, and browser-only goal storage.
- `backend/` — FastAPI validation, PostgreSQL dataset persistence, governed ingestion, source gates, population context, savings calculation, API tests, and the locked `uv`/Ruff toolchain.
- `backend/datasets/` — openly licensed snapshots plus the source and licence registry.
- `docs/prototypes/` — approved mentor-facing visual prototype.
- `docs/superpowers/specs/` — approved product and technical design.
- `docs/planning/` — implementation plan, decisions, and verification log.
- `docs/verification/` — current test evidence and mentor-review screenshots.
- `docs/DATA_MANAGEMENT_PLAN.md` — acquisition, quality, retention, security, and data-governance plan.
- `docs/database-design.md` — PostgreSQL schema, lineage, repository, and migration design.
- `localtesting.md` — controlling local setup, run, review, and test instructions.

## Current evidence boundary

The enabled OpenDOSM snapshot provides an all-age Malaysian crude death-rate context by dataset-compatible sex under CC BY 4.0. It is not a personal risk estimate or age-specific cause ranking.

The mentor accepted the CC BY-NC-SA 3.0 IGO licence for the WHO cause-of-death, lifestyle-rule, and recommendation source sets. They remain inactive until verified snapshots and feature-specific rules or recommendation content are registered. The public journey omits those internal readiness states and never invents fallback health claims.

Contributors start with [AGENTS.md](AGENTS.md) and then read the applicable product, architecture, UI, or dataset authority. Reviewers start with [localtesting.md](localtesting.md). The latest recorded verification and unresolved deployment gaps are in [docs/verification/2026-08-08-vercel-deployment.md](docs/verification/2026-08-08-vercel-deployment.md).

Deployment uses one Vercel project rooted at `backend/`; branch tracking, the local deployment
build, and Preview verification are documented in [localtesting.md](localtesting.md).
