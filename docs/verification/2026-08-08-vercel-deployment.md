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

## Pending live verification

No Vercel project was linked from this checkout, so a Vercel Preview URL and Production URL were
not available in this verification run. Follow `localtesting.md` to import the GitHub repository,
set `backend` as the Root Directory, enable source files outside that directory, disable deployment
skipping, and track `main` for Production. Then repeat the browser journey and GET checks against
the generated Preview URL before merging.
