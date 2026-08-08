# Vercel Deployment Verification

Date: 2026-08-08

Branch: `kuan/dev-start`

Scope: one-project Vercel deployment adapter, static frontend build, same-origin FastAPI routing,
Git branch deployment runbook, and deployment security headers.

The backend manifest pins Vercel and local tooling to Python 3.12.x so the runtime does not drift
when Vercel changes its platform default.

## Verified locally

### Vercel frontend package

Command run from `backend/`:

```bash
npm --prefix ../frontend ci
npm --prefix ../frontend run build -- --outDir ../backend/frontend_dist --emptyOutDir
```

Result: passed. Vite generated `backend/frontend_dist/index.html`, one CSS asset, and one JavaScript
asset. The output was 428 KB and remained ignored by Git.

### Backend

Commands:

```bash
uv sync --locked
uv run ruff check .
uv run ruff format --check .
uv run pytest
```

Result: passed. Ruff reported no issues, 24 Python files were formatted, and all 55 tests passed.

### Frontend

Commands:

```bash
npm install
npm test
npm run typecheck
npm run build
```

Result: passed. All 37 tests passed across 12 files, TypeScript passed, and the normal Vite
production build completed.

### Combined local production package

The compiled frontend was served by FastAPI on an unused local port. GET requests to `/`,
`/api/health`, and `/api/sources` returned HTTP 200. The root document contained the MAHA title
and React mount element. The health response returned version `0.1.0`, a request identifier,
`Cache-Control: no-store`, and the configured security headers.

## Dependency audit concerns

The audits were read-only and did not change dependencies.

- `uv run pip-audit --local` reported 12 advisories for `pypdf==6.12.1`, with fixes spread across
  later `pypdf` releases up to 6.15.0. Runtime use is limited to parsing checksum-verified,
  repository-controlled WHO PDF snapshots; the application accepts no uploaded PDFs.
- `npm audit` reported one high-severity advisory for `nanoid@3.3.16`. It is a transitive
  build-time dependency through Vite and PostCSS; application code does not call it directly.

These existing dependency findings require a separately verified lockfile update before treating
the dependency audits as clean. They did not cause the deployment configuration or application
test gates to fail.

## Live Preview verification

Live verification completed on 2026-08-09 against Vercel project `maha` in team `TM11`.
The project is linked to `Kuan330/middle-age-app`, uses `backend` as the project root, creates
Preview deployments from non-production branches, and tracks `main` for Production.

Two early Preview deployments built the frontend successfully but returned FastAPI HTTP 404 at
`/` because Vercel's reserved top-level `public/` directory was not included in the Python function
bundle. Commit `ba10081` moved the generated files to ignored `backend/frontend_dist/`, which the
FastAPI application mounts at `/`.

Preview deployment `dpl_BGz8WgFeQTat7GuG4Sfcg296W8KV` reached `READY`. Browser verification
completed the five-step journey with these results:

- the MAHA entry screen and all five journey steps rendered;
- `/api/population-trends` and `/api/sources` returned HTTP 200;
- `/api/assessment` and `/api/savings` returned HTTP 200;
- the savings example returned RM 15.00 weekly, RM 65.00 monthly, and RM 780.00 annually;
- the browser-only goal saved and displayed its confirmation; and
- Vercel reported no runtime errors in the checked 30-minute window.

The only browser console error was Vercel Preview Toolbar feedback JavaScript being rejected by
the application's `script-src 'self'` content-security policy. Application scripts and API calls
were unaffected; the policy was not weakened for Preview-only tooling.
