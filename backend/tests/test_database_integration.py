import os

import pytest
from fastapi.testclient import TestClient

from app.main import create_app

DATABASE_TEST_URL = os.environ.get("DATABASE_TEST_URL")
pytestmark = pytest.mark.skipif(
    not DATABASE_TEST_URL,
    reason="DATABASE_TEST_URL is required for PostgreSQL integration tests.",
)


def test_assessment_reads_the_ingested_postgresql_observation() -> None:
    client = TestClient(create_app(database_url=DATABASE_TEST_URL))
    response = client.post(
        "/api/assessment",
        json={
            "age": 48,
            "dataset_sex": "female",
            "lifestyle_answers": {
                "tobacco_use": "never",
                "alcohol_days_per_week": 0,
                "physical_activity_days_per_week": 3,
                "fruit_vegetable_servings_per_day": 2.5,
                "sugary_drink_days_per_week": 0,
            },
        },
    )

    assert response.status_code == 200
    context = response.json()["population_context"]
    assert context["status"] == "available"
    assert context["value"] == 5.3
    assert context["data_as_of"] == "2024-01-01"
