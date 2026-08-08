# MAHA Vercel Deployment Design

Date: 2026-08-08

Status: approved for implementation

## Purpose

Deploy the existing React and FastAPI application as one same-origin Vercel project. A push to
any non-production branch creates a Preview deployment. A push or merge to `main` creates the
Production deployment.

## Chosen approach

Use `backend/` as the Vercel project root.

- Vercel detects the existing Python 3.12 and FastAPI dependencies from `backend/pyproject.toml`.
- A project script exposes the existing `app.main:app` ASGI application without adding a second
  application implementation.
- The Vercel build command installs the locked frontend dependencies and builds Vite into
  `backend/public/`.
- Vercel serves `backend/public/` through its CDN and serves the FastAPI application as one Python
  function on the same deployment domain.
- Browser requests keep using relative `/api/*` URLs, so the deployment adds no cross-origin API
  configuration.
- The versioned evidence snapshots stay inside the backend project root and are packaged with the
  FastAPI function.

## Alternatives considered

### Separate frontend and backend projects

Rejected because it requires an API-domain configuration or edge proxy, complicates CORS, and can
pair a frontend Preview with the wrong backend Preview.

### Vercel Services

Rejected because the multi-service feature is private beta and is unnecessary for the current
single-product deployment.

## Routing and security

- `/` and generated frontend assets are static CDN files from `backend/public/`.
- `/api/*`, `/docs`, and `/openapi.json` are handled by the existing FastAPI application.
- Vercel applies the existing content-security, frame, referrer, permissions, and content-type
  response-header policy to the deployment boundary.
- FastAPI continues to add request identifiers and `Cache-Control: no-store` to API responses.
- Assessment and savings requests remain in memory. Deployment adds no database, account,
  analytics, or external runtime-data service.

## Git deployment behavior

- Vercel connects directly to the existing GitHub repository.
- The Production branch is `main`.
- Every other pushed branch, including `kuan/dev-start`, produces or updates a Preview deployment.
- The project must enable source files outside the Root Directory because the frontend is a sibling
  of `backend/`.
- Deployment skipping must be disabled so changes in either `frontend/` or `backend/` always build
  the combined application.

## Failure behavior

- A failed dependency install, frontend typecheck, frontend build, or Python build fails the new
  deployment and leaves the previous Production deployment active.
- Missing or invalid evidence continues to fail closed through the existing source registry.
- No fallback deployment points Preview traffic at Production APIs.

## Verification contract

Before the first Production deployment:

1. parse and review the committed Vercel configuration;
2. run the Vercel frontend build command and confirm `backend/public/index.html` and generated
   assets exist;
3. run backend Ruff checks and tests;
4. run frontend tests, typecheck, and the normal production build;
5. verify the local combined FastAPI production package;
6. after connecting the Git repository, verify `/`, `/api/health`, `/api/sources`, assessment,
   population trends, and savings on a Preview URL; and
7. merge to `main` only after the Preview deployment passes.
