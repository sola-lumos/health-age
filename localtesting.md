# Local Testing and Review

This is the required runbook for starting and reviewing the application locally. The repository is currently at the approved-design stage; the commands below are the implementation contract and become executable when the frontend and backend scaffold is added after design-specification review.

## Expected local services

| Service | URL | Purpose |
| --- | --- | --- |
| Frontend | `http://127.0.0.1:5173` | Five-screen user journey |
| Backend health check | `http://127.0.0.1:8000/api/health` | Confirms the API is running |
| Backend API documentation | `http://127.0.0.1:8000/docs` | Inspect and exercise API contracts |
| Data-source registry | `http://127.0.0.1:8000/api/sources` | Review source, licence, version, and feature status |

## First-time setup

### Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
```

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
source .venv/bin/activate
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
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
3. Confirm mortality information is disabled when its source licence is not approved.
4. Review all evidence-supported lifestyle flags without a health score or ranking.
5. Choose one first action and a separate spending-linked behaviour.
6. Enter current, target, and replacement weekly amounts.
7. Verify gross, replacement, and net weekly, monthly, and annual figures.
8. Save one goal, reload the browser, and verify that goal remains on the same device.

## Automated tests

### Backend

```bash
cd backend
source .venv/bin/activate
python -m pytest
```

### Frontend unit tests

```bash
cd frontend
npm test
```

### Browser flow tests

```bash
cd frontend
npm run test:e2e
```

## Stop the application

Press `Ctrl-C` in both service terminals.

## Port checks

If a service cannot start because its port is occupied:

```bash
lsof -nP -iTCP:5173 -sTCP:LISTEN
lsof -nP -iTCP:8000 -sTCP:LISTEN
```

Inspect the owning process before stopping it. Do not terminate an unfamiliar process.
