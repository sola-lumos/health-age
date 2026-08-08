import hashlib
import json
from pathlib import Path

from fastapi.testclient import TestClient

from app.main import create_app


def _client_for_snapshot(tmp_path: Path, snapshot: str) -> TestClient:
    raw_directory = tmp_path / "raw"
    raw_directory.mkdir()
    snapshot_path = raw_directory / "mortality.csv"
    snapshot_path.write_text(snapshot, encoding="utf-8")
    manifest_path = tmp_path / "sources.json"
    manifest_path.write_text(
        json.dumps(
            [
                {
                    "id": "test-mortality-source",
                    "title": "Mortality source",
                    "publisher": "Official publisher",
                    "landingPageUrl": "https://example.test/source",
                    "downloadUrl": "https://example.test/source.csv",
                    "licence": "CC BY 4.0",
                    "dataAsOf": "2024",
                    "retrievedAt": "2026-08-02",
                    "sha256": hashlib.sha256(snapshot.encode()).hexdigest(),
                    "enabledFeatures": ["general_mortality_context"],
                    "approvalStatus": "approved",
                    "snapshotPath": "raw/mortality.csv",
                }
            ]
        ),
        encoding="utf-8",
    )
    return TestClient(create_app(source_manifest_path=manifest_path))


def test_population_trends_are_derived_from_the_verified_snapshot(
    tmp_path: Path,
) -> None:
    client = _client_for_snapshot(
        tmp_path,
        "date,sex,ethnicity,abs,rate\n"
        "2000-01-01,female,overall,40,4.0\n"
        "2000-01-01,male,overall,60,6.0\n"
        "2000-01-01,both,overall,100,5.0\n"
        "2024-01-01,female,overall,50,5.0\n"
        "2024-01-01,male,overall,70,7.0\n"
        "2024-01-01,both,chinese,30,8.0\n"
        "2024-01-01,both,other_citizen,,\n"
        "2024-01-01,both,overall,120,6.0\n",
    )

    response = client.get("/api/population-trends")

    assert response.status_code == 200
    assert response.json() == {
        "trend": {
            "female": [
                {"year": 2000, "abs": 40.0, "rate": 4.0},
                {"year": 2024, "abs": 50.0, "rate": 5.0},
            ],
            "male": [
                {"year": 2000, "abs": 60.0, "rate": 6.0},
                {"year": 2024, "abs": 70.0, "rate": 7.0},
            ],
            "both": [
                {"year": 2000, "abs": 100.0, "rate": 5.0},
                {"year": 2024, "abs": 120.0, "rate": 6.0},
            ],
        },
        "trendStartYear": 2000,
        "trendEndYear": 2024,
        "ethnicityYear": 2024,
        "ethnicityRates": {"chinese": 8.0, "overall": 6.0},
        "source": {
            "id": "test-mortality-source",
            "title": "Mortality source",
            "publisher": "Official publisher",
            "landingPageUrl": "https://example.test/source",
            "downloadUrl": "https://example.test/source.csv",
            "licence": "CC BY 4.0",
        },
    }


def test_population_trends_fail_closed_when_snapshot_checksum_is_invalid(
    tmp_path: Path,
) -> None:
    raw_directory = tmp_path / "raw"
    raw_directory.mkdir()
    (raw_directory / "mortality.csv").write_text(
        "date,sex,ethnicity,abs,rate\n2024-01-01,both,overall,198992,5.8\n",
        encoding="utf-8",
    )
    manifest_path = tmp_path / "sources.json"
    manifest_path.write_text(
        json.dumps(
            [
                {
                    "id": "bad-mortality-source",
                    "title": "Mortality source",
                    "publisher": "Official publisher",
                    "landingPageUrl": "https://example.test/source",
                    "downloadUrl": "https://example.test/source.csv",
                    "licence": "CC BY 4.0",
                    "dataAsOf": "2024",
                    "retrievedAt": "2026-08-02",
                    "sha256": "0" * 64,
                    "enabledFeatures": ["general_mortality_context"],
                    "approvalStatus": "approved",
                    "snapshotPath": "raw/mortality.csv",
                }
            ]
        ),
        encoding="utf-8",
    )
    client = TestClient(create_app(source_manifest_path=manifest_path))

    response = client.get("/api/population-trends")

    assert response.status_code == 503
    assert response.json() == {"detail": "Population trends are unavailable."}
