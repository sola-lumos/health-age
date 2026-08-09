import pytest
from sqlalchemy.engine import Engine

from app.database import (
    DatabaseConfigurationError,
    create_database_resources,
    database_url_from_environment,
    validate_database_url,
)

VALID_URL = "postgresql+psycopg://app:secret@db.example.test:5432/health"


def test_database_url_is_required() -> None:
    with pytest.raises(DatabaseConfigurationError, match="required"):
        database_url_from_environment({})


@pytest.mark.parametrize(
    "database_url",
    [
        "sqlite:///local.db",
        "mysql://app:secret@db.example.test/health",
        "postgresql+psycopg://app:secret@/health",
        "postgresql+psycopg://app:secret@db.example.test",
        "not a url",
    ],
)
def test_database_url_rejects_non_postgresql_or_incomplete_values(
    database_url: str,
) -> None:
    with pytest.raises(DatabaseConfigurationError):
        validate_database_url(database_url)


def test_database_url_accepts_supported_postgresql_driver() -> None:
    assert validate_database_url(VALID_URL) == VALID_URL


def test_database_resources_are_created_without_opening_a_connection() -> None:
    resources = create_database_resources(VALID_URL)

    assert isinstance(resources.engine, Engine)
    assert resources.engine.pool._pre_ping is True
    assert resources.session_factory.kw["expire_on_commit"] is False
    resources.engine.dispose()


def test_plain_postgresql_url_uses_the_installed_psycopg_driver() -> None:
    resources = create_database_resources("postgresql://app:secret@db.example.test:5432/health")

    assert resources.engine.url.drivername == "postgresql+psycopg"
    resources.engine.dispose()
