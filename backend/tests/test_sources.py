import hashlib
import json
from pathlib import Path

from fastapi.testclient import TestClient

from app.main import DEFAULT_MANIFEST_PATH, create_app


def _write_manifest(
    directory: Path,
    *,
    approval_status: str,
    checksum: str | None,
    snapshot_content: bytes | None = b"trusted snapshot\n",
) -> Path:
    raw_directory = directory / "raw"
    raw_directory.mkdir()
    snapshot_path = raw_directory / "source.csv"
    if snapshot_content is not None:
        snapshot_path.write_bytes(snapshot_content)

    manifest_path = directory / "sources.json"
    manifest_path.write_text(
        json.dumps(
            [
                {
                    "id": "test-source",
                    "title": "Test source",
                    "publisher": "Official publisher",
                    "landingPageUrl": "https://example.test/source",
                    "downloadUrl": "https://example.test/source.csv",
                    "licence": "CC BY 4.0",
                    "dataAsOf": "2024",
                    "retrievedAt": "2026-08-02",
                    "sha256": checksum,
                    "enabledFeatures": ["general_mortality_context"],
                    "approvalStatus": approval_status,
                    "snapshotPath": "raw/source.csv",
                }
            ]
        ),
        encoding="utf-8",
    )
    return manifest_path


def test_sources_enable_approved_snapshot_with_matching_checksum(tmp_path: Path) -> None:
    content = b"trusted snapshot\n"
    manifest_path = _write_manifest(
        tmp_path,
        approval_status="approved",
        checksum=hashlib.sha256(content).hexdigest(),
        snapshot_content=content,
    )
    client = TestClient(create_app(source_manifest_path=manifest_path))

    response = client.get("/api/sources")

    assert response.status_code == 200
    assert response.json() == {
        "sources": [
            {
                "id": "test-source",
                "title": "Test source",
                "publisher": "Official publisher",
                "landingPageUrl": "https://example.test/source",
                "downloadUrl": "https://example.test/source.csv",
                "licence": "CC BY 4.0",
            }
        ]
    }


def test_sources_fail_closed_when_checksum_does_not_match(tmp_path: Path) -> None:
    manifest_path = _write_manifest(
        tmp_path,
        approval_status="approved",
        checksum="0" * 64,
    )
    client = TestClient(create_app(source_manifest_path=manifest_path))

    response = client.get("/api/sources")

    assert response.status_code == 200
    assert response.json() == {"sources": []}


def test_sources_fail_closed_while_mentor_approval_is_pending(tmp_path: Path) -> None:
    content = b"trusted snapshot\n"
    manifest_path = _write_manifest(
        tmp_path,
        approval_status="pending_mentor_approval",
        checksum=hashlib.sha256(content).hexdigest(),
        snapshot_content=content,
    )
    client = TestClient(create_app(source_manifest_path=manifest_path))

    response = client.get("/api/sources")

    assert response.status_code == 200
    assert response.json() == {"sources": []}


def test_sources_record_mentor_approved_who_sets_without_activating_missing_snapshots() -> None:
    manifest = json.loads(DEFAULT_MANIFEST_PATH.read_text(encoding="utf-8"))
    registered = {source["id"]: source for source in manifest}
    client = TestClient(create_app())

    response = client.get("/api/sources")

    assert response.status_code == 200
    public_source_ids = {source["id"] for source in response.json()["sources"]}
    for source_id in (
        "who-global-health-estimates-candidate",
        "who-steps-candidate",
        "who-health-guidelines-candidate",
    ):
        assert registered[source_id]["approvalStatus"] == "approved"
        assert registered[source_id]["snapshotPath"] is None
        assert source_id not in public_source_ids


def test_sources_public_api_omits_unsnapshotted_who_population_candidates() -> None:
    client = TestClient(create_app())

    response = client.get("/api/sources")

    assert response.status_code == 200
    assert [source["id"] for source in response.json()["sources"]] == [
        "opendosm-death-sex-ethnic-2024"
    ]
