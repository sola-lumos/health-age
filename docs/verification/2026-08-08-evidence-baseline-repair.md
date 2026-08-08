# Evidence Baseline Repair Verification — 2026-08-08

## Scope

- Restored the frontend TypeScript/build baseline after the `origin/main` update.
- Replaced the unregistered population-trends JSON runtime dependency with derivation from the
  approved, checksum-verified OpenDOSM CSV snapshot.
- Kept internal evidence-registry diagnostics out of the public unavailable state.
- Added visible chart attribution and a source link.
- Preserved current product behaviour: population context remains separate from lifestyle answers,
  and unsupported lifestyle observations and health recommendations remain omitted.

## Automated verification

Backend:

```text
uv sync --locked                         passed
uv run ruff check .                      passed
uv run ruff format --check .             passed
uv run pytest                            42 passed
```

Frontend:

```text
npm install                              passed
npm test                                 34 passed
npm run typecheck                        passed
npm run build                            passed
npm audit --omit=dev --json              0 production vulnerabilities
```

The full npm audit still reports one high-severity transitive development dependency advisory:
`vite -> postcss -> nanoid@3.3.16` (`GHSA-2v37-7h3g-55p8`). It is not included in the production
dependency audit and was not changed in this evidence-integrity repair.

## Integrated verification

- `GET /api/health` returned `200` with version `0.1.0`.
- `GET /api/sources` returned only the active OpenDOSM attribution.
- `GET /api/population-trends` returned `200` using the registered CSV snapshot, including
  2000–2024 female, male, and combined series, 2024 non-blank ethnicity rates, and source
  attribution.
- The welcome screen rendered both charts with `Department of Statistics Malaysia · CC BY 4.0 ·
  View source` beside them.
- A live male assessment reached Step 3 and displayed the 2024 all-age crude rate of 6.4 per 1,000,
  its limitation, and OpenDOSM attribution. No browser console errors were reported.
