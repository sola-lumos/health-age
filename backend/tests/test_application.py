import json
import tomllib
from pathlib import Path

from fastapi.testclient import TestClient

from app.app import app as vercel_app
from app.main import DEFAULT_FRONTEND_DIST_PATH, create_app
from app.main import app as production_app

BACKEND_ROOT = Path(__file__).resolve().parents[1]


def test_vercel_entrypoint_exports_the_production_application() -> None:
    assert vercel_app is production_app


def test_vercel_configuration_defines_frontend_build_and_security_headers() -> None:
    pyproject = tomllib.loads((BACKEND_ROOT / "pyproject.toml").read_text(encoding="utf-8"))
    assert pyproject["project"]["requires-python"] == "~=3.12.0"

    build_command = pyproject["tool"]["vercel"]["scripts"]["build"]

    assert build_command == (
        "npm --prefix ../frontend ci && "
        "npm --prefix ../frontend run build -- "
        "--outDir ../backend/frontend_dist --emptyOutDir"
    )
    assert DEFAULT_FRONTEND_DIST_PATH == BACKEND_ROOT / "frontend_dist"

    vercel = json.loads((BACKEND_ROOT / "vercel.json").read_text(encoding="utf-8"))
    assert vercel["framework"] == "fastapi"

    deployment_headers = {
        header["key"]: header["value"] for header in vercel["headers"][0]["headers"]
    }
    assert deployment_headers == {
        "Content-Security-Policy": (
            "default-src 'self'; img-src 'self' data:; "
            "style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'"
        ),
        "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
        "Referrer-Policy": "no-referrer",
        "X-Content-Type-Options": "nosniff",
        "X-Frame-Options": "DENY",
    }


def test_api_responses_include_request_and_security_metadata() -> None:
    response = TestClient(create_app()).get("/api/health")

    assert response.status_code == 200
    assert response.headers["x-request-id"]
    assert response.headers["cache-control"] == "no-store"
    assert response.headers["x-content-type-options"] == "nosniff"
    assert response.headers["x-frame-options"] == "DENY"
    assert response.headers["referrer-policy"] == "no-referrer"


def test_production_app_serves_the_compiled_frontend(tmp_path: Path) -> None:
    (tmp_path / "index.html").write_text(
        "<!doctype html><title>MAHA — Middle Age Health Action</title>",
        encoding="utf-8",
    )

    client = TestClient(create_app(frontend_dist_path=tmp_path))

    assert client.get("/").status_code == 200
    assert "MAHA — Middle Age Health Action" in client.get("/").text
    assert client.get("/api/health").json() == {"status": "ok", "version": "0.1.0"}


def test_default_app_falls_back_to_the_local_frontend_build(
    tmp_path: Path,
    monkeypatch,
) -> None:
    deployment_bundle = tmp_path / "frontend_dist"
    local_build = tmp_path / "dist"
    local_build.mkdir()
    (local_build / "index.html").write_text(
        "<!doctype html><title>Local MAHA build</title>",
        encoding="utf-8",
    )
    monkeypatch.setattr("app.main.DEFAULT_FRONTEND_DIST_PATH", deployment_bundle)
    monkeypatch.setattr("app.main.LOCAL_FRONTEND_DIST_PATH", local_build)

    response = TestClient(create_app()).get("/")

    assert response.status_code == 200
    assert "Local MAHA build" in response.text
