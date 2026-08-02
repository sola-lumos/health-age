# Middle-Age Health Action

A simple educational prototype for Malaysian adults aged 40–60. It keeps population context, reported lifestyle information, direct behaviour savings, and one locally stored goal visibly separate.

## Repository layout

- `frontend/` — React, Vite, TypeScript, UI tests, and browser-only goal storage.
- `backend/` — FastAPI validation, source gates, population context, savings calculation, API tests, and the locked `uv`/Ruff toolchain.
- `backend/datasets/` — openly licensed snapshots plus the source and licence registry.
- `docs/prototypes/` — approved mentor-facing visual prototype.
- `docs/superpowers/specs/` — approved product and technical design.
- `docs/planning/` — implementation plan, decisions, and verification log.
- `docs/verification/` — current test evidence and mentor-review screenshots.
- `localtesting.md` — controlling local setup, run, review, and test instructions.

## Current evidence boundary

The enabled OpenDOSM snapshot provides an all-age Malaysian crude death-rate context by dataset-compatible sex under CC BY 4.0. It is not a personal risk estimate or age-specific cause ranking.

WHO cause-of-death, lifestyle-rule, and recommendation sources remain disabled until the mentor accepts their CC BY-NC-SA 3.0 IGO licence for this non-commercial student prototype. The app shows those unavailable states rather than inventing fallback claims.

Start with [localtesting.md](localtesting.md). The latest verified outcome is in [docs/verification/2026-08-02-local-prototype-review.md](docs/verification/2026-08-02-local-prototype-review.md).
