import pytest
from fastapi.testclient import TestClient

from app.main import create_app


def test_savings_returns_auditable_weekly_monthly_and_annual_figures() -> None:
    client = TestClient(create_app())

    response = client.post(
        "/api/savings",
        json={
            "behaviour": "tobacco_products",
            "current_weekly": 100,
            "target_weekly": 40,
            "replacement_weekly": 10,
        },
    )

    assert response.status_code == 200
    assert response.json() == {
        "behaviour": "tobacco_products",
        "label": "net_savings",
        "periods": {
            "weekly": {"gross": 60.0, "replacement": 10.0, "net": 50.0},
            "monthly": {"gross": 260.0, "replacement": 43.33, "net": 216.67},
            "annual": {"gross": 3120.0, "replacement": 520.0, "net": 2600.0},
        },
    }


def test_savings_labels_negative_net_as_additional_investment() -> None:
    client = TestClient(create_app())

    response = client.post(
        "/api/savings",
        json={
            "behaviour": "sugary_drinks",
            "current_weekly": 40,
            "target_weekly": 30,
            "replacement_weekly": 25,
        },
    )

    assert response.status_code == 200
    assert response.json()["label"] == "additional_investment"
    assert response.json()["periods"] == {
        "weekly": {"gross": 10.0, "replacement": 25.0, "net": -15.0},
        "monthly": {"gross": 43.33, "replacement": 108.33, "net": -65.0},
        "annual": {"gross": 520.0, "replacement": 1300.0, "net": -780.0},
    }


def test_savings_labels_zero_net_as_break_even() -> None:
    client = TestClient(create_app())

    response = client.post(
        "/api/savings",
        json={
            "behaviour": "alcohol",
            "current_weekly": 40,
            "target_weekly": 30,
            "replacement_weekly": 10,
        },
    )

    assert response.status_code == 200
    assert response.json()["label"] == "break_even"


@pytest.mark.parametrize(
    ("field", "value"),
    [
        ("current_weekly", -0.01),
        ("target_weekly", -0.01),
        ("replacement_weekly", -0.01),
        ("current_weekly", 10.001),
        ("target_weekly", 5.001),
        ("replacement_weekly", 1.001),
    ],
)
def test_savings_rejects_invalid_money(field: str, value: float) -> None:
    payload = {
        "behaviour": "alcohol",
        "current_weekly": 10,
        "target_weekly": 5,
        "replacement_weekly": 1,
    }
    payload[field] = value
    client = TestClient(create_app())

    response = client.post("/api/savings", json=payload)

    assert response.status_code == 422


def test_savings_rejects_target_above_current_spending() -> None:
    client = TestClient(create_app())

    response = client.post(
        "/api/savings",
        json={
            "behaviour": "alcohol",
            "current_weekly": 10,
            "target_weekly": 10.01,
            "replacement_weekly": 0,
        },
    )

    assert response.status_code == 422


def test_savings_rejects_unknown_fields() -> None:
    client = TestClient(create_app())

    response = client.post(
        "/api/savings",
        json={
            "behaviour": "alcohol",
            "current_weekly": 10,
            "target_weekly": 5,
            "replacement_weekly": 1,
            "investment_return": 0.08,
        },
    )

    assert response.status_code == 422
