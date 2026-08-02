import csv
import hashlib
import json
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.main import create_app


def _assessment_payload() -> dict[str, object]:
    return {
        "age": 48,
        "dataset_sex": "female",
        "lifestyle_answers": {
            "tobacco_use": "current",
            "alcohol_days_per_week": 2,
            "physical_activity_days_per_week": 3,
            "fruit_vegetable_servings_per_day": 2.5,
            "sugary_drink_days_per_week": 4,
        },
    }


def _client_for_approved_snapshot(
    tmp_path: Path,
    snapshot_bytes: bytes,
) -> tuple[TestClient, Path]:
    raw_directory = tmp_path / "raw"
    raw_directory.mkdir()
    snapshot_path = raw_directory / "mortality.csv"
    snapshot_path.write_bytes(snapshot_bytes)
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
                    "sha256": hashlib.sha256(snapshot_bytes).hexdigest(),
                    "enabledFeatures": ["general_mortality_context"],
                    "approvalStatus": "approved",
                    "snapshotPath": "raw/mortality.csv",
                }
            ]
        ),
        encoding="utf-8",
    )
    return TestClient(create_app(source_manifest_path=manifest_path)), snapshot_path


def test_assessment_returns_verified_population_context_without_health_claims() -> None:
    client = TestClient(create_app())

    response = client.post("/api/assessment", json=_assessment_payload())

    assert response.status_code == 200
    body = response.json()
    assert body["population_context"]["status"] == "available"
    assert body["population_context"]["value"] == 5.3
    assert body["population_context"]["unit"] == "deaths per 1,000 population"
    assert body["population_context"]["data_as_of"] == "2024-01-01"
    assert "all-age population rate" in body["population_context"]["limitation"]
    assert body["lifestyle_flags"] == []
    assert body["recommendations"] == []


def test_assessment_uses_the_requested_dataset_sex_for_population_context() -> None:
    payload = _assessment_payload()
    payload["dataset_sex"] = "male"
    client = TestClient(create_app())

    response = client.post("/api/assessment", json=payload)

    assert response.status_code == 200
    assert response.json()["population_context"]["value"] == 6.4


def test_assessment_exposes_mentor_gated_features_as_unavailable() -> None:
    client = TestClient(create_app())

    response = client.post("/api/assessment", json=_assessment_payload())

    assert response.status_code == 200
    unavailable = {item["id"]: item for item in response.json()["unavailable_features"]}
    assert set(unavailable) == {
        "age_sex_cause_context",
        "lifestyle_evidence_rules",
        "lifestyle_recommendations",
    }
    assert unavailable["age_sex_cause_context"]["source_ids"] == [
        "who-global-health-estimates-candidate"
    ]
    assert "mentor" in unavailable["age_sex_cause_context"]["explanation"].lower()


def test_assessment_derives_only_reported_spending_behaviours() -> None:
    client = TestClient(create_app())

    response = client.post("/api/assessment", json=_assessment_payload())

    assert response.status_code == 200
    assert response.json()["eligible_savings_behaviours"] == [
        "tobacco_products",
        "alcohol",
        "sugary_drinks",
    ]


def test_assessment_returns_no_spending_behaviour_when_none_is_reported() -> None:
    payload = _assessment_payload()
    payload["lifestyle_answers"] = {
        "tobacco_use": "former",
        "alcohol_days_per_week": 0,
        "physical_activity_days_per_week": 0,
        "fruit_vegetable_servings_per_day": 0,
        "sugary_drink_days_per_week": 0,
    }
    client = TestClient(create_app())

    response = client.post("/api/assessment", json=payload)

    assert response.status_code == 200
    assert response.json()["eligible_savings_behaviours"] == []


@pytest.mark.parametrize("age", [39, 61])
def test_assessment_rejects_age_outside_the_approved_audience(age: int) -> None:
    payload = _assessment_payload()
    payload["age"] = age
    client = TestClient(create_app())

    response = client.post("/api/assessment", json=payload)

    assert response.status_code == 422


def test_assessment_rejects_unknown_fields_at_every_schema_level() -> None:
    payload = _assessment_payload()
    payload["unknown"] = "not allowed"
    lifestyle = payload["lifestyle_answers"]
    assert isinstance(lifestyle, dict)
    lifestyle["medical_history"] = "not collected"
    client = TestClient(create_app())

    response = client.post("/api/assessment", json=payload)

    assert response.status_code == 422


@pytest.mark.parametrize(
    ("field", "value"),
    [
        ("alcohol_days_per_week", -1),
        ("alcohol_days_per_week", 8),
        ("physical_activity_days_per_week", -1),
        ("physical_activity_days_per_week", 8),
        ("fruit_vegetable_servings_per_day", -0.1),
        ("fruit_vegetable_servings_per_day", 20.1),
        ("sugary_drink_days_per_week", -1),
        ("sugary_drink_days_per_week", 8),
    ],
)
def test_assessment_rejects_lifestyle_values_outside_contract(
    field: str,
    value: float,
) -> None:
    payload = _assessment_payload()
    lifestyle = payload["lifestyle_answers"]
    assert isinstance(lifestyle, dict)
    lifestyle[field] = value
    client = TestClient(create_app())

    response = client.post("/api/assessment", json=payload)

    assert response.status_code == 422


def test_assessment_rejects_non_finite_lifestyle_values() -> None:
    payload = _assessment_payload()
    lifestyle = payload["lifestyle_answers"]
    assert isinstance(lifestyle, dict)
    lifestyle["fruit_vegetable_servings_per_day"] = float("inf")
    client = TestClient(create_app())

    response = client.post(
        "/api/assessment",
        content=json.dumps(payload),
        headers={"content-type": "application/json"},
    )

    assert response.status_code == 422


def test_assessment_fails_closed_when_population_snapshot_checksum_is_invalid(
    tmp_path: Path,
) -> None:
    raw_directory = tmp_path / "raw"
    raw_directory.mkdir()
    (raw_directory / "mortality.csv").write_text(
        "date,sex,ethnicity,abs,rate\n2024-01-01,female,overall,85126,5.3\n",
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

    response = client.post("/api/assessment", json=_assessment_payload())

    assert response.status_code == 200
    context = response.json()["population_context"]
    assert context["status"] == "unavailable"
    assert context["value"] is None
    assert "checksum_mismatch" in context["reason"]


def test_assessment_fails_closed_when_approved_snapshot_is_not_utf8(
    tmp_path: Path,
) -> None:
    client, _ = _client_for_approved_snapshot(
        tmp_path,
        b"date,sex,ethnicity,abs,rate\n2024-01-01,female,overall,85126,\xff\n",
    )

    response = client.post("/api/assessment", json=_assessment_payload())

    assert response.status_code == 200
    context = response.json()["population_context"]
    assert context["status"] == "unavailable"
    assert context["value"] is None
    assert context["reason"] == "The verified population snapshot could not be interpreted."


def test_assessment_fails_closed_when_approved_snapshot_exceeds_csv_limits(
    tmp_path: Path,
) -> None:
    oversized_field = b"x" * (csv.field_size_limit() + 1)
    client, _ = _client_for_approved_snapshot(
        tmp_path,
        b"date,sex,ethnicity,abs,rate\n"
        + b"2024-01-01,female,overall,"
        + oversized_field
        + b",5.3\n",
    )

    response = client.post("/api/assessment", json=_assessment_payload())

    assert response.status_code == 200
    context = response.json()["population_context"]
    assert context["status"] == "unavailable"
    assert context["value"] is None
    assert context["reason"] == "The verified population snapshot could not be interpreted."


def test_assessment_fails_closed_when_approved_snapshot_cannot_be_read(
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    client, snapshot_path = _client_for_approved_snapshot(
        tmp_path,
        b"date,sex,ethnicity,abs,rate\n2024-01-01,female,overall,85126,5.3\n",
    )
    real_open = Path.open

    def open_with_snapshot_read_failure(
        path: Path,
        *args: object,
        **kwargs: object,
    ) -> object:
        if path == snapshot_path and kwargs.get("encoding") == "utf-8":
            raise OSError("Snapshot became unreadable after verification")
        return real_open(path, *args, **kwargs)

    monkeypatch.setattr(Path, "open", open_with_snapshot_read_failure)

    response = client.post("/api/assessment", json=_assessment_payload())

    assert response.status_code == 200
    context = response.json()["population_context"]
    assert context["status"] == "unavailable"
    assert context["value"] is None
    assert context["reason"] == "The verified population snapshot could not be interpreted."
