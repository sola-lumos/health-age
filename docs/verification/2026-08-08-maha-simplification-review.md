# MAHA Simplification Verification

Date: 2026-08-08

Scope: approved MAHA naming, visual simplification, and frontend responsibility refactor.

## Automated verification

### Frontend

```text
npm test -- --run
9 test files passed
29 tests passed

npm run typecheck
passed

npm run build
passed; 46 modules transformed
```

The suite covers the five-screen journey, MAHA first-use naming, HTTP and goal-storage adapters,
assessment validation and conversion, guarded journey transitions and pending-request cancellation, savings validation, loading,
failure, success and stale-result clearing, goal validation, save, replacement and storage failure,
and savings/goal composition.

### Backend

```text
uv sync --locked
resolved 55 packages; audited 53 packages

uv run ruff check .
passed

uv run ruff format --check .
19 files already formatted

uv run pytest
39 tests passed
```

The backend route, validation, evidence, mortality, and savings boundaries remain unchanged. Its
displayed API title now uses the MAHA brand.

### Dependency checks

```text
npm install
up to date; audited 162 packages

npm audit
0 vulnerabilities

uv run pip-audit --local
No known vulnerabilities found
```

`npm install` also reported two dependency install scripts not yet covered by npm's optional
`allowScripts` configuration. This is an operational notice, not a reported vulnerability, and no
install-script approval was added by this change.

## Browser verification

Playwright CLI exercised the Vite frontend and FastAPI backend through the live `/api` proxy.

| Check | Result |
| --- | --- |
| Viewports | Passed at `320 × 844`, `390 × 844`, and `1440 × 900` |
| Branding | `MAHA`, expanded name, `#99CC33`, and `#003333` confirmed |
| Responsive containment | Document width equalled viewport width at both sizes |
| Keyboard focus | Visible focus confirmed; screen headings receive transition focus |
| Assessment validation | Empty submit kept the user on screen 2 and focused invalid `age` |
| Evidence boundary | OpenDOSM context rendered separately; WHO-derived features remained unavailable |
| Five-screen journey | Progress advanced from 20% through 100% |
| Savings validation | Target-above-current error remained local to the calculator |
| Savings states | Additional investment, no net change, and potential savings all rendered |
| Stale result | Editing a money value cleared the previous calculation |
| Goal persistence | Goal saved, survived reload, opened directly, showed replacement, and remained visible when storage was intentionally blocked |
| Console | Zero errors and zero warnings; only React's development info message appeared |

## Scope review

- Ruff remains part of the backend quality gate.
- No API path, schema, calculation, dataset, source gate, or persistence contract changed.
- The pre-existing project-local AgilePlace documentation and tooling changes were preserved and
  excluded from this implementation's staging scope.

## Public source presentation

The full source registry and API version are excluded from the public welcome screen. The frontend
also no longer requests or stores API health data solely for that diagnostic display. Source
registry data remains available to evidence screens, which show the compact pattern
`Data source: Publisher · Licence · View source` beside an actual displayed result. Candidate
sources are not listed in unavailable-state cards. If source metadata cannot be loaded, the UI
shows `Attribution unavailable.` without exposing an internal registry identifier.

Fresh verification after this change:

```text
npm test
11 test files passed; 33 tests passed

npm run typecheck
passed

npm run build
passed; 46 modules transformed

uv sync --locked
resolved 55 packages; audited 53 packages

uv run ruff check .
passed

uv run ruff format --check .
19 files already formatted

uv run pytest
39 tests passed
```

Playwright confirmed that the welcome screen has no source registry or API diagnostic panel. At
`390 × 844`, document width equalled viewport width. The health-context screen contained one
`View source` link for the OpenDOSM dataset supporting the displayed mortality result and zero
candidate-source links. The browser console reported zero errors and zero warnings.
