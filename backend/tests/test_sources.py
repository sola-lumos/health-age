import hashlib
import json
from pathlib import Path

from fastapi.testclient import TestClient

from app.main import create_app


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
    source = response.json()["sources"][0]
    assert source["runtimeStatus"] == "enabled"
    assert source["availableFeatures"] == ["general_mortality_context"]


def test_sources_fail_closed_when_checksum_does_not_match(tmp_path: Path) -> None:
    manifest_path = _write_manifest(
        tmp_path,
        approval_status="approved",
        checksum="0" * 64,
    )
    client = TestClient(create_app(source_manifest_path=manifest_path))

    response = client.get("/api/sources")

    assert response.status_code == 200
    source = response.json()["sources"][0]
    assert source["runtimeStatus"] == "checksum_mismatch"
    assert source["availableFeatures"] == []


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
    source = response.json()["sources"][0]
    assert source["runtimeStatus"] == "pending_mentor_approval"
    assert source["availableFeatures"] == []


def test_sources_inventory_lists_who_population_candidates_as_disabled() -> None:
    client = TestClient(create_app())

    response = client.get("/api/sources")

    assert response.status_code == 200
    sources = {source["id"]: source for source in response.json()["sources"]}
    expected = {
        "who-tobacco-use-prevalence-candidate": {
            "title": (
                "Age-standardized prevalence of tobacco use among persons 15 years and older (%)"
            ),
            "landingPageUrl": "https://data.who.int/indicators/i/847662C/75DDA77",
            "downloadUrl": (
                "https://srhdpeuwpubsa.blob.core.windows.net/whdh/DATADOT/"
                "INDICATOR/75DDA77_ALL_LATEST.csv"
            ),
        },
        "who-alcohol-per-capita-consumption-candidate": {
            "title": (
                "Total alcohol per capita (>= 15 years of age) consumption (litres of pure alcohol)"
            ),
            "landingPageUrl": "https://data.who.int/indicators/i/EF38E6A/EE6F72A",
            "downloadUrl": (
                "https://srhdpeuwpubsa.blob.core.windows.net/whdh/DATADOT/"
                "INDICATOR/EE6F72A_ALL_LATEST.csv"
            ),
        },
    }

    for source_id, urls in expected.items():
        source = sources[source_id]
        assert source["title"] == urls["title"]
        assert source["publisher"] == "World Health Organization"
        assert source["landingPageUrl"] == urls["landingPageUrl"]
        assert source["downloadUrl"] == urls["downloadUrl"]
        assert source["licence"] == "CC BY 4.0"
        assert source["approvalStatus"] == "identified_not_snapshotted"
        assert source["runtimeStatus"] == "disabled"
        assert source["enabledFeatures"] == []
        assert source["availableFeatures"] == []
        assert source["dataAsOf"] is None
        assert source["retrievedAt"] is None
        assert source["sha256"] is None
        assert source["snapshotPath"] is None
