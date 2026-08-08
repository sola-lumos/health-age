import csv
import hashlib
import json
from io import BytesIO
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from pypdf import PdfWriter

from app.main import DEFAULT_MANIFEST_PATH, create_app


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
    payload = _assessment_payload()
    lifestyle = payload["lifestyle_answers"]
    assert isinstance(lifestyle, dict)
    lifestyle["tobacco_use"] = "never"
    client = TestClient(create_app())

    response = client.post("/api/assessment", json=payload)

    assert response.status_code == 200
    body = response.json()
    assert body["population_context"]["status"] == "available"
    assert body["population_context"]["value"] == 5.3
    assert body["population_context"]["unit"] == "deaths per 1,000 population"
    assert body["population_context"]["data_as_of"] == "2024-01-01"
    assert "all-age population rate" in body["population_context"]["limitation"]
    assert body["lifestyle_flags"] == []
    assert body["population_statistics"] == []
    assert body["recommendations"] == []


def test_current_tobacco_returns_supported_context_and_quit_action() -> None:
    client = TestClient(create_app())

    response = client.post("/api/assessment", json=_assessment_payload())

    assert response.status_code == 200
    body = response.json()
    assert body["lifestyle_flags"] == [
        {
            "id": "current_tobacco_use",
            "area": "tobacco",
            "title": "Current tobacco use",
            "explanation": (
                "You said you currently use tobacco. Tobacco can harm the heart, lungs and "
                "blood vessels, and can cause cancer."
            ),
            "associated_conditions": [
                "Heart disease",
                "Stroke",
                "Lung disease",
                "Cancer",
            ],
            "source_ids": ["who-tobacco-health-effects-2019"],
            "recommendation_id": "make_a_quit_plan",
        }
    ]
    assert body["population_statistics"] == [
        {
            "id": "malaysia_ischaemic_heart_disease_deaths_2021",
            "title": "Heart disease in Malaysia",
            "statement": (
                "WHO estimated about 41,500 deaths from ischaemic heart disease in Malaysia "
                "in 2021."
            ),
            "geography": "Malaysia",
            "data_as_of": "2021",
            "value": 41505.5115688158,
            "display_value": "about 41,500",
            "unit": "estimated deaths",
            "source_ids": ["who-global-health-estimates-2021"],
            "limitation": "This is a population estimate. It does not predict your health.",
        }
    ]
    assert body["recommendations"] == [
        {
            "id": "make_a_quit_plan",
            "title": "Make a quit plan",
            "explanation": (
                "Choose a quit date, prepare for triggers and ask someone you trust or a "
                "quit-support service for help."
            ),
            "steps": [],
            "source_ids": ["who-tobacco-cessation-guideline-2024"],
        }
    ]


def test_assessment_uses_the_requested_dataset_sex_for_population_context() -> None:
    payload = _assessment_payload()
    payload["dataset_sex"] = "male"
    client = TestClient(create_app())

    response = client.post("/api/assessment", json=payload)

    assert response.status_code == 200
    assert response.json()["population_context"]["value"] == 6.4


def test_assessment_does_not_expose_internal_feature_readiness() -> None:
    payload = _assessment_payload()
    lifestyle = payload["lifestyle_answers"]
    assert isinstance(lifestyle, dict)
    lifestyle["tobacco_use"] = "never"
    client = TestClient(create_app())

    response = client.post("/api/assessment", json=payload)

    assert response.status_code == 200
    body = response.json()
    assert "unavailable_features" not in body
    assert body["lifestyle_flags"] == []
    assert body["population_statistics"] == []
    assert body["recommendations"] == []


@pytest.mark.parametrize("tobacco_use", ["former", "never"])
def test_non_current_tobacco_does_not_return_current_use_results(tobacco_use: str) -> None:
    payload = _assessment_payload()
    lifestyle = payload["lifestyle_answers"]
    assert isinstance(lifestyle, dict)
    lifestyle["tobacco_use"] = tobacco_use
    client = TestClient(create_app())

    response = client.post("/api/assessment", json=payload)

    assert response.status_code == 200
    body = response.json()
    assert body["lifestyle_flags"] == []
    assert body["population_statistics"] == []
    assert body["recommendations"] == []


def _client_for_tobacco_sources(
    tmp_path: Path,
    *,
    health_content: bytes | None = None,
    health_checksum: str | None = None,
    cessation_content: bytes | None = None,
    cessation_checksum: str | None = None,
    ghe_content: bytes | None = None,
    ghe_checksum: str | None = None,
) -> TestClient:
    raw_directory = tmp_path / "raw"
    raw_directory.mkdir()
    sources = []
    evidence_directory = DEFAULT_MANIFEST_PATH.parent / "raw"
    if health_content is None:
        health_content = (evidence_directory / "who_tobacco_health_effects_2019.pdf").read_bytes()
    if cessation_content is None:
        cessation_content = (
            evidence_directory / "who_tobacco_cessation_guideline_2024.pdf"
        ).read_bytes()

    for source_id, filename, content, checksum in (
        (
            "who-tobacco-health-effects-2019",
            "health.pdf",
            health_content,
            health_checksum,
        ),
        (
            "who-tobacco-cessation-guideline-2024",
            "cessation.pdf",
            cessation_content,
            cessation_checksum,
        ),
    ):
        snapshot_path = raw_directory / filename
        snapshot_path.write_bytes(content)
        sources.append(
            {
                "id": source_id,
                "title": source_id,
                "publisher": "World Health Organization",
                "landingPageUrl": "https://example.test/source",
                "downloadUrl": "https://example.test/source.pdf",
                "licence": "CC BY-NC-SA 3.0 IGO",
                "dataAsOf": "2024",
                "retrievedAt": "2026-08-08",
                "sha256": checksum or hashlib.sha256(content).hexdigest(),
                "enabledFeatures": ["tobacco_lifestyle_guidance"],
                "approvalStatus": "approved",
                "snapshotPath": f"raw/{filename}",
            }
        )

    if ghe_content is not None:
        ghe_path = raw_directory / "ghe.xlsx"
        ghe_path.write_bytes(ghe_content)
        sources.append(
            {
                "id": "who-global-health-estimates-2021",
                "title": "WHO Global Health Estimates",
                "publisher": "World Health Organization",
                "landingPageUrl": "https://example.test/ghe",
                "downloadUrl": "https://example.test/ghe.xlsx",
                "licence": "CC BY-NC-SA 3.0 IGO",
                "dataAsOf": "2021",
                "retrievedAt": "2026-08-08",
                "sha256": ghe_checksum or hashlib.sha256(ghe_content).hexdigest(),
                "enabledFeatures": ["tobacco_heart_disease_context"],
                "approvalStatus": "approved",
                "snapshotPath": "raw/ghe.xlsx",
            }
        )

    manifest_path = tmp_path / "sources.json"
    manifest_path.write_text(json.dumps(sources), encoding="utf-8")
    return TestClient(create_app(source_manifest_path=manifest_path))


def _valid_unrelated_pdf() -> bytes:
    output = BytesIO()
    writer = PdfWriter()
    writer.add_blank_page(width=100, height=100)
    writer.write(output)
    return output.getvalue()


@pytest.mark.parametrize("checksum_field", ["health_checksum", "cessation_checksum"])
def test_tobacco_results_fail_closed_when_guidance_checksum_is_invalid(
    tmp_path: Path,
    checksum_field: str,
) -> None:
    client = _client_for_tobacco_sources(tmp_path, **{checksum_field: "0" * 64})

    response = client.post("/api/assessment", json=_assessment_payload())

    assert response.status_code == 200
    body = response.json()
    assert body["lifestyle_flags"] == []
    assert body["population_statistics"] == []
    assert body["recommendations"] == []


@pytest.mark.parametrize("content_field", ["health_content", "cessation_content"])
def test_tobacco_results_fail_closed_when_guidance_is_not_a_pdf(
    tmp_path: Path,
    content_field: str,
) -> None:
    client = _client_for_tobacco_sources(tmp_path, **{content_field: b"not a PDF"})

    response = client.post("/api/assessment", json=_assessment_payload())

    assert response.status_code == 200
    body = response.json()
    assert body["lifestyle_flags"] == []
    assert body["population_statistics"] == []
    assert body["recommendations"] == []


@pytest.mark.parametrize("content_field", ["health_content", "cessation_content"])
def test_tobacco_results_fail_closed_when_pdf_has_unrelated_content(
    tmp_path: Path,
    content_field: str,
) -> None:
    client = _client_for_tobacco_sources(
        tmp_path,
        **{content_field: _valid_unrelated_pdf()},
    )

    response = client.post("/api/assessment", json=_assessment_payload())

    assert response.status_code == 200
    body = response.json()
    assert body["lifestyle_flags"] == []
    assert body["population_statistics"] == []
    assert body["recommendations"] == []


def test_invalid_ghe_snapshot_omits_only_the_matched_statistic(tmp_path: Path) -> None:
    client = _client_for_tobacco_sources(tmp_path, ghe_content=b"not an XLSX workbook")

    response = client.post("/api/assessment", json=_assessment_payload())

    assert response.status_code == 200
    body = response.json()
    assert [flag["id"] for flag in body["lifestyle_flags"]] == ["current_tobacco_use"]
    assert body["population_statistics"] == []
    assert [recommendation["id"] for recommendation in body["recommendations"]] == [
        "make_a_quit_plan"
    ]


def test_ghe_checksum_failure_omits_only_the_matched_statistic(tmp_path: Path) -> None:
    ghe_snapshot = DEFAULT_MANIFEST_PATH.parent / "raw" / "who_ghe2021_deaths_bycountry_2021.xlsx"
    client = _client_for_tobacco_sources(
        tmp_path,
        ghe_content=ghe_snapshot.read_bytes(),
        ghe_checksum="0" * 64,
    )

    response = client.post("/api/assessment", json=_assessment_payload())

    assert response.status_code == 200
    body = response.json()
    assert [flag["id"] for flag in body["lifestyle_flags"]] == ["current_tobacco_use"]
    assert body["population_statistics"] == []
    assert [recommendation["id"] for recommendation in body["recommendations"]] == [
        "make_a_quit_plan"
    ]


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
    assert "reason" not in context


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
    assert "reason" not in context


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
    assert "reason" not in context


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
    assert "reason" not in context
