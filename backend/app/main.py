import logging
import os
from pathlib import Path
from time import perf_counter
from uuid import uuid4

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

APP_VERSION = "0.1.0"


DEFAULT_MANIFEST_PATH = Path(__file__).resolve().parents[1] / "datasets" / "sources.json"
DEFAULT_FRONTEND_DIST_PATH = Path(__file__).resolve().parents[1] / "frontend_dist"
LOCAL_FRONTEND_DIST_PATH = Path(__file__).resolve().parents[2] / "frontend" / "dist"
LOGGER = logging.getLogger("middle_age_health_action.requests")


def create_app(
    source_manifest_path: Path | None = None,
    frontend_dist_path: Path | None = None,
    database_url: str | None = None,
    mortality_repository=None,
) -> FastAPI:
    from app.api.routes import router
    from app.database import create_database_resources
    from app.db.repositories import PostgresMortalityRepository, SnapshotMortalityRepository
    from app.services.source_registry import SourceRegistry

    application = FastAPI(
        title="MAHA — Middle Age Health Action API",
        version=APP_VERSION,
    )
    application.state.source_registry = SourceRegistry(
        source_manifest_path or DEFAULT_MANIFEST_PATH
    )
    configured_database_url = database_url or os.environ.get("DATABASE_URL")
    if mortality_repository is not None:
        application.state.mortality_repository = mortality_repository
        application.state.database_resources = None
    elif configured_database_url:
        resources = create_database_resources(configured_database_url)
        application.state.database_resources = resources
        application.state.mortality_repository = PostgresMortalityRepository(
            resources.session_factory
        )
    else:
        application.state.database_resources = None
        application.state.mortality_repository = SnapshotMortalityRepository(
            application.state.source_registry
        )

    @application.middleware("http")
    async def request_metadata(request: Request, call_next):
        request_id = uuid4().hex
        started_at = perf_counter()
        response = await call_next(request)
        duration_ms = (perf_counter() - started_at) * 1000

        response.headers["X-Request-ID"] = request_id
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Referrer-Policy"] = "no-referrer"
        response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"
        response.headers["Content-Security-Policy"] = (
            "default-src 'self'; img-src 'self' data:; "
            "style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'"
        )
        if request.url.path.startswith("/api/"):
            response.headers["Cache-Control"] = "no-store"

        LOGGER.info(
            "request_id=%s method=%s path=%s status=%s duration_ms=%.2f",
            request_id,
            request.method,
            request.url.path,
            response.status_code,
            duration_ms,
        )
        return response

    @application.exception_handler(RequestValidationError)
    async def validation_error_handler(
        _request: Request,
        error: RequestValidationError,
    ) -> JSONResponse:
        safe_errors = [
            {
                "type": item["type"],
                "loc": list(item["loc"]),
                "msg": item["msg"],
            }
            for item in error.errors()
        ]
        return JSONResponse(status_code=422, content={"detail": safe_errors})

    application.include_router(router)

    compiled_frontend = (frontend_dist_path or DEFAULT_FRONTEND_DIST_PATH).resolve()
    if frontend_dist_path is None and not (compiled_frontend / "index.html").is_file():
        compiled_frontend = LOCAL_FRONTEND_DIST_PATH.resolve()
    if (compiled_frontend / "index.html").is_file():
        application.mount(
            "/",
            StaticFiles(directory=compiled_frontend, html=True),
            name="frontend",
        )
    return application


app = create_app()
