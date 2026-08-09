# Local Testing and Review

This is the controlling runbook for starting, testing, and reviewing the application locally.

The latest deployment verification and unresolved gaps are in
`docs/verification/2026-08-08-vercel-deployment.md`. Mentor-review screenshots remain in
`docs/verification/2026-08-02-local-prototype-review.md`.

Prerequisites: `uv`, Python 3.12.x, Node.js 20.19+, and npm.

## Expected local services

| Service | URL | Purpose |
| --- | --- | --- |
| Frontend | `http://127.0.0.1:5173` | Five-screen user journey |
| Backend health check | `http://127.0.0.1:8000/api/health` | Confirms the API is running |
| Backend API documentation | `http://127.0.0.1:8000/docs` | Inspect and exercise API contracts |
| Active source attribution | `http://127.0.0.1:8000/api/sources` | Review attribution returned for evidence currently shown in MAHA |

## First-time setup

### Backend

```bash
cd backend
uv sync --locked
```

`uv` reads `pyproject.toml`, verifies `uv.lock`, and manages `backend/.venv` automatically.

### Frontend

```bash
cd frontend
npm install
```

## Start the application

Use two terminal windows from the repository root.

### Terminal 1 - backend

```bash
cd backend
uv run uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

### Terminal 2 - frontend

```bash
cd frontend
npm run dev -- --host 127.0.0.1
```

Open `http://127.0.0.1:5173` for review. The Vite development server proxies `/api` requests to FastAPI, so browser requests remain same-origin during local development.

## Quick verification

```bash
curl -fsS http://127.0.0.1:8000/api/health
curl -fsS http://127.0.0.1:8000/api/sources
```

Expected review path:

1. Complete age, sex, and five lifestyle areas.
2. Confirm missing or invalid answers show inline validation.
3. Confirm the checksum-verified OpenDOSM all-age mortality context appears separately from lifestyle information.
4. With current tobacco use, confirm the tobacco observation, associated conditions, separate WHO
   Malaysia estimate, source links, and **Make a quit plan** action appear.
5. Repeat with former and never tobacco use; confirm none receives a current-use result or quit
   action.
6. Confirm unsupported features are omitted without showing internal source-readiness details.
7. Choose a separate spending-linked behaviour reported in the assessment.
8. Enter current, target, and replacement weekly amounts.
9. Verify gross, replacement, and net weekly, monthly, and annual figures.
10. Save one goal, reload the browser, and verify that goal remains on the same device.

## Automated tests

### Backend

```bash
cd backend
uv sync --locked
uv run ruff check .
uv run ruff format --check .
uv run pytest
```

### Frontend unit tests

```bash
cd frontend
npm test
npm run typecheck
npm run build
```

### Dependency audits

These commands require internet access to query the package advisory services.

```bash
cd backend
uv run pip-audit --local

cd ../frontend
npm audit
```

## Review the production package locally

## PostgreSQL migration and ingestion

Configure a disposable or managed PostgreSQL database, then run:

```bash
cd backend
export DATABASE_URL='postgresql+psycopg://USER:PASSWORD@HOST:PORT/DATABASE'
uv run alembic upgrade head
uv run python -m app.ingestion.cli
uv run python -m app.ingestion.cli  # must report idempotent=True
```

For the real integration test, set `DATABASE_TEST_URL` to a migrated and ingested non-production
database. Never point tests at Production.

Build the frontend first, then start FastAPI. FastAPI detects `frontend/dist` and serves it at `http://127.0.0.1:8000/` while keeping `/api/*` and `/docs` available.

```bash
cd frontend
npm run build

cd ../backend
uv sync --locked
uv run uvicorn app.main:app --host 127.0.0.1 --port 8000
```

The normal two-terminal Vite workflow remains the recommended development path because it provides hot reload.

## Build the Vercel package locally

Vercel uses `backend/` as the project root. Its configured build installs the locked frontend
dependencies and emits the static application to the ignored `backend/frontend_dist/` directory.

Run the exact cloud build command from `backend/`:

```bash
cd backend
npm --prefix ../frontend ci
npm --prefix ../frontend run build -- --outDir ../backend/frontend_dist --emptyOutDir
test -f frontend_dist/index.html
test -n "$(find frontend_dist/assets -type f -print -quit)"
```

The normal frontend build still writes to `frontend/dist/` for the local combined FastAPI review.
Do not commit `backend/frontend_dist/`.

## Connect Vercel to GitHub

Create one Vercel project from the existing GitHub repository with these settings:

| Setting | Value |
| --- | --- |
| Root Directory | `backend` |
| Framework Preset | FastAPI |
| Include source files outside the Root Directory | Enabled |
| Skip deployment | Disabled |
| Production branch | `main` |
| Build Command | Use the repository setting from `backend/pyproject.toml` |
| Output Directory | Leave unset |

Do not add a separate frontend Vercel project and do not add an API base URL. The frontend uses
same-origin `/api/*` requests, so each Preview deployment exercises the frontend and backend from
the same commit.

With the Git integration enabled:

- a push to any non-production branch creates or updates its Preview deployment;
- a pull request receives a Preview deployment URL; and
- a push or merge to `main` creates the Production deployment.

After the first Preview deployment, verify the generated deployment URL:

```bash
curl -fsS https://YOUR-PREVIEW-URL/
curl -fsS https://YOUR-PREVIEW-URL/api/health
curl -fsS https://YOUR-PREVIEW-URL/api/sources
```

Complete the normal browser review path against the Preview URL before merging to `main`.

## Stop the application

Press `Ctrl-C` in both service terminals.

## Port checks

If a service cannot start because its port is occupied:

```bash
lsof -nP -iTCP:5173 -sTCP:LISTEN
lsof -nP -iTCP:8000 -sTCP:LISTEN
```

Inspect the owning process before stopping it. Do not terminate an unfamiliar process.
