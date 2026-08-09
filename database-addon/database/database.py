import os
from collections.abc import Mapping
from dataclasses import dataclass

from sqlalchemy import Engine, create_engine
from sqlalchemy.engine import make_url
from sqlalchemy.exc import ArgumentError
from sqlalchemy.orm import Session, sessionmaker

DATABASE_URL_ENV = "DATABASE_URL"
SUPPORTED_DRIVERS = {"postgresql", "postgresql+psycopg"}


class DatabaseConfigurationError(ValueError):
    """Raised when the database connection setting is missing or unsafe."""


@dataclass(frozen=True)
class DatabaseResources:
    engine: Engine
    session_factory: sessionmaker[Session]


def database_url_from_environment(
    environment: Mapping[str, str] | None = None,
) -> str:
    values = os.environ if environment is None else environment
    database_url = values.get(DATABASE_URL_ENV, "").strip()
    if not database_url:
        raise DatabaseConfigurationError("DATABASE_URL is required.")
    return validate_database_url(database_url)


def validate_database_url(database_url: str) -> str:
    try:
        parsed = make_url(database_url)
    except (ArgumentError, ValueError) as error:
        raise DatabaseConfigurationError("DATABASE_URL is invalid.") from error

    if parsed.drivername not in SUPPORTED_DRIVERS:
        raise DatabaseConfigurationError("DATABASE_URL must use PostgreSQL with psycopg.")
    if not parsed.database:
        raise DatabaseConfigurationError("DATABASE_URL must name a database.")
    if not parsed.host:
        raise DatabaseConfigurationError("DATABASE_URL must name a host.")
    return database_url


def create_database_resources(database_url: str) -> DatabaseResources:
    validated_url = validate_database_url(database_url)
    parsed_url = make_url(validated_url)
    if parsed_url.drivername == "postgresql":
        parsed_url = parsed_url.set(drivername="postgresql+psycopg")
    engine = create_engine(
        parsed_url,
        pool_pre_ping=True,
    )
    return DatabaseResources(
        engine=engine,
        session_factory=sessionmaker(
            bind=engine,
            class_=Session,
            expire_on_commit=False,
        ),
    )
