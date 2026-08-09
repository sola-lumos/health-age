import csv
from dataclasses import dataclass
from datetime import date
from decimal import Decimal
from typing import Protocol

from sqlalchemy import select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session, sessionmaker

from app.db.models import DatasetVersion, MortalityObservation
from app.services.source_registry import SourceRegistry


@dataclass(frozen=True)
class MortalityRecord:
    observation_date: date
    rate_per_thousand: Decimal


class MortalityRepository(Protocol):
    def latest_overall_rate(self, source_id: str, dataset_sex: str) -> MortalityRecord | None:
        """Return the latest active all-population rate for a dataset sex."""


class PostgresMortalityRepository:
    def __init__(self, session_factory: sessionmaker[Session]) -> None:
        self.session_factory = session_factory

    def latest_overall_rate(self, source_id: str, dataset_sex: str) -> MortalityRecord | None:
        statement = (
            select(
                MortalityObservation.observation_date,
                MortalityObservation.rate_per_thousand,
            )
            .join(
                DatasetVersion,
                DatasetVersion.id == MortalityObservation.dataset_version_id,
            )
            .where(
                DatasetVersion.source_id == source_id,
                DatasetVersion.status == "active",
                MortalityObservation.sex == dataset_sex,
                MortalityObservation.ethnicity == "overall",
                MortalityObservation.rate_per_thousand.is_not(None),
            )
            .order_by(MortalityObservation.observation_date.desc())
            .limit(1)
        )
        try:
            with self.session_factory() as session:
                row = session.execute(statement).one_or_none()
        except SQLAlchemyError:
            return None
        if row is None:
            return None
        return MortalityRecord(
            observation_date=row.observation_date,
            rate_per_thousand=row.rate_per_thousand,
        )


class SnapshotMortalityRepository:
    """Local/test compatibility adapter while production uses PostgreSQL."""

    def __init__(self, registry: SourceRegistry) -> None:
        self.registry = registry

    def latest_overall_rate(self, source_id: str, dataset_sex: str) -> MortalityRecord | None:
        snapshot_path = self.registry.snapshot_for(source_id)
        if snapshot_path is None:
            return None
        try:
            with snapshot_path.open(newline="", encoding="utf-8") as source_file:
                candidates = [
                    MortalityRecord(
                        observation_date=date.fromisoformat(row["date"]),
                        rate_per_thousand=Decimal(row["rate"]),
                    )
                    for row in csv.DictReader(source_file)
                    if row.get("sex") == dataset_sex
                    and row.get("ethnicity") == "overall"
                    and row.get("rate")
                ]
        except (ArithmeticError, csv.Error, KeyError, OSError, TypeError, UnicodeError, ValueError):
            return None
        return max(candidates, key=lambda item: item.observation_date) if candidates else None
