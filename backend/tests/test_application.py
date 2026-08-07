from pathlib import Path

from fastapi.testclient import TestClient

from app.main import create_app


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
