import json
import uuid
from dataclasses import dataclass
from datetime import UTC, date, datetime
from pathlib import Path

from pydantic import TypeAdapter
from sqlalchemy import select, update
from sqlalchemy.orm import Session, sessionmaker

from app.db.models import (
    DataQualityResult,
    DatasetSource,
    DatasetVersion,
    FeatureSourceLink,
    IngestionRun,
    MortalityObservation,
)
from app.ingestion.mortality import MortalityValidationReport, validate_mortality_snapshot
from app.models.source import ApprovalStatus, SourceManifestEntry

PIPELINE_VERSION = "opendosm-mortality-v1"
MORTALITY_SOURCE_ID = "opendosm-death-sex-ethnic-2024"


class IngestionRejectedError(ValueError):
    """Raised after a rejected ingestion and its quality evidence are recorded."""


@dataclass(frozen=True)
class IngestionOutcome:
    ingestion_run_id: uuid.UUID
    dataset_version_id: int
    rows_loaded: int
    idempotent: bool


def ingest_registered_mortality_snapshot(
    session_factory: sessionmaker[Session],
    manifest_path: Path,
    *,
    source_id: str = MORTALITY_SOURCE_ID,
) -> IngestionOutcome:
    source = _load_source(manifest_path, source_id)
    if source.approval_status != ApprovalStatus.APPROVED:
        raise IngestionRejectedError("The source is not approved for ingestion.")
    if source.snapshot_path is None or source.sha256 is None:
        raise IngestionRejectedError("The approved source has no registered snapshot.")

    snapshot_path = (manifest_path.resolve().parent / source.snapshot_path).resolve()
    try:
        snapshot_path.relative_to(manifest_path.resolve().parent)
    except ValueError as error:
        raise IngestionRejectedError("The snapshot path escapes the dataset directory.") from error

    report = validate_mortality_snapshot(snapshot_path, source.sha256)
    with session_factory.begin() as session:
        _upsert_source(session, source)
        dataset_version = session.scalar(
            select(DatasetVersion).where(DatasetVersion.sha256 == report.actual_sha256)
        )
        if dataset_version is None:
            dataset_version = DatasetVersion(
                source_id=source.id,
                data_as_of=source.data_as_of,
                retrieved_at=_optional_date(source.retrieved_at),
                sha256=report.actual_sha256,
                snapshot_path=source.snapshot_path,
                status="staged",
            )
            session.add(dataset_version)
            session.flush()

        existing_run = session.scalar(
            select(IngestionRun).where(
                IngestionRun.dataset_version_id == dataset_version.id,
                IngestionRun.pipeline_version == PIPELINE_VERSION,
            )
        )
        if existing_run is not None:
            if existing_run.status != "succeeded":
                raise IngestionRejectedError(
                    f"A recorded ingestion for this version is {existing_run.status}."
                )
            return IngestionOutcome(
                ingestion_run_id=existing_run.id,
                dataset_version_id=dataset_version.id,
                rows_loaded=existing_run.rows_loaded,
                idempotent=True,
            )

        ingestion_run = IngestionRun(
            dataset_version_id=dataset_version.id,
            pipeline_version=PIPELINE_VERSION,
            status="running",
            rows_read=_rows_read(report),
            rows_loaded=0,
            rows_rejected=0,
        )
        session.add(ingestion_run)
        session.flush()
        _record_quality_results(session, ingestion_run.id, report)

        if report.blocking_failure:
            ingestion_run.status = "failed"
            ingestion_run.completed_at = datetime.now(UTC)
            ingestion_run.rows_rejected = _rows_read(report)
            ingestion_run.error_message = "Blocking data-quality rules failed."
            dataset_version.status = "rejected"
            rejected_run_id = ingestion_run.id
            rejected_version_id = dataset_version.id
        else:
            session.add_all(
                [
                    MortalityObservation(
                        dataset_version_id=dataset_version.id,
                        observation_date=row.observation_date,
                        sex=row.sex,
                        ethnicity=row.ethnicity,
                        death_count=row.death_count,
                        rate_per_thousand=row.rate_per_thousand,
                    )
                    for row in report.rows
                ]
            )
            session.execute(
                update(DatasetVersion)
                .where(
                    DatasetVersion.source_id == source.id,
                    DatasetVersion.id != dataset_version.id,
                    DatasetVersion.status == "active",
                )
                .values(status="superseded")
            )
            dataset_version.status = "active"
            ingestion_run.status = "succeeded"
            ingestion_run.completed_at = datetime.now(UTC)
            ingestion_run.rows_loaded = len(report.rows)
            for feature_id in source.enabled_features:
                session.merge(
                    FeatureSourceLink(
                        source_id=source.id,
                        feature_id=feature_id,
                        enabled=True,
                    )
                )
            return IngestionOutcome(
                ingestion_run_id=ingestion_run.id,
                dataset_version_id=dataset_version.id,
                rows_loaded=len(report.rows),
                idempotent=False,
            )

    raise IngestionRejectedError(
        f"Ingestion {rejected_run_id} rejected dataset version {rejected_version_id}."
    )


def _load_source(manifest_path: Path, source_id: str) -> SourceManifestEntry:
    raw_manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    sources = TypeAdapter(list[SourceManifestEntry]).validate_python(raw_manifest)
    source = next((entry for entry in sources if entry.id == source_id), None)
    if source is None:
        raise IngestionRejectedError(f"Unknown source: {source_id}")
    return source


def _upsert_source(session: Session, source: SourceManifestEntry) -> None:
    session.merge(
        DatasetSource(
            id=source.id,
            title=source.title,
            publisher=source.publisher,
            landing_page_url=str(source.landing_page_url) if source.landing_page_url else None,
            download_url=str(source.download_url) if source.download_url else None,
            licence=source.licence,
            approval_status=source.approval_status.value,
        )
    )


def _record_quality_results(
    session: Session,
    ingestion_run_id: uuid.UUID,
    report: MortalityValidationReport,
) -> None:
    session.add_all(
        [
            DataQualityResult(
                ingestion_run_id=ingestion_run_id,
                rule_code=result.rule_code,
                severity=result.severity,
                status=result.status,
                affected_rows=result.affected_rows,
                details=result.details,
            )
            for result in report.quality_results
        ]
    )


def _rows_read(report: MortalityValidationReport) -> int:
    row_count = next(
        (result for result in report.quality_results if result.rule_code == "row_count"),
        None,
    )
    if row_count is None:
        return 0
    return int(row_count.details["rows_read"])


def _optional_date(value: str | None) -> date | None:
    return date.fromisoformat(value) if value else None
