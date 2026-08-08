# Tobacco Health Context Verification

Date: 2026-08-08

Branch: `kuan/dev-start`

Design authority: `docs/superpowers/specs/2026-08-08-tobacco-health-context-design.md`

## Verified result

Current tobacco use returns one source-backed observation, four associated-condition labels, one
separately labelled WHO Malaysia estimate, and **Make a quit plan**. Former and never tobacco use do
not receive those current-use outputs. Tobacco guidance and the matched WHO estimate fail closed as
independent evidence bundles.

The public assessment response does not expose source-registry reasons, checksums, feature names, or
other operational diagnostics.

## Evidence snapshots

| Snapshot | SHA-256 | Runtime validation |
| --- | --- | --- |
| `who_tobacco_health_effects_2019.pdf` | `d3e208a9ca76e619c38664a8a9e44c54f49366d6b335ca5e17b9ae5b61f9cf87` | Strict PDF parse plus approved cardiovascular, lung-cancer, and chronic-lung-disease content |
| `who_tobacco_cessation_guideline_2024.pdf` | `2bdff1fbebaf93742665600434c43a5f474cb828c5f333a04187d362e41aafa7` | Strict PDF parse plus guideline-title and behavioural-support content |
| `who_ghe2021_deaths_bycountry_2021.xlsx` | `1f593b791db8a9408fdce1973ef2b16b4cd5c9cf8e1838b661e0be9ffa5b7418` | Exact sheet dimensions, persons, cause code 1130, Malaysia/MYS, and source value `41.505511568815798` thousand |

The GHE workbook was temporarily moved to an explicit local backup during the unavailable-statistic
browser check, restored immediately afterward, and its SHA-256 reverified.

## Automated verification

Backend:

- `uv sync --locked` — passed; 58 packages resolved and 56 audited.
- `uv run ruff check .` — passed.
- `uv run ruff format --check .` — passed; 23 files formatted.
- `uv run pytest` — passed; 53 tests.

Frontend:

- `npm install` — completed; dependencies already current.
- `npm test` — passed; 37 tests across 12 files.
- `npm run typecheck` — passed.
- `npm run build` — passed; Vite production bundle generated.

`npm install` also reported one existing high-severity dependency advisory and three install scripts
awaiting explicit allow-list review. No automatic dependency fix or script approval was applied as
part of this feature.

## Integrated browser verification

Reviewed through `http://127.0.0.1:5173/` using the live five-screen journey:

1. **Current use, all evidence valid** — Step 3 showed the tobacco explanation, Heart disease,
   Stroke, Lung disease, Cancer, the WHO estimate of about 41,500 deaths, limitations, and source
   links. Step 4 showed the exact approved quit-plan statement and a separate tobacco-products
   savings choice.
2. **Former use** — Step 3 showed the simple no-result state; Step 4 showed no health
   recommendation and no tobacco savings choice.
3. **Never used** — Step 3 showed the simple no-result state and no current-use output.
4. **GHE workbook unavailable** — Step 3 kept the tobacco observation and condition labels but
   omitted the matched statistic. Step 4 still offered **Make a quit plan** and kept the separate
   tobacco-products savings choice.

The browser was returned to the complete current-use Step 3 result after restoring the workbook.

## Review findings closed

The standards and specification reviews identified and prompted fixes for public diagnostic
leakage, shallow PDF checks, partial GHE validation, mutable domain collections, inconsistent action
copy and source title, an empty Step 4 practical-steps region, fixed chart years, missing chart
failure states, and a non-standard statistic-card border. All material findings were corrected and
retested. Repeated test-manifest setup remains a non-blocking refactoring opportunity.
