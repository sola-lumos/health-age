import uuid
from datetime import date, datetime
from decimal import Decimal
from typing import Any

from sqlalchemy import (
    JSON,
    BigInteger,
    Boolean,
    CheckConstraint,
    Date,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    MetaData,
    Numeric,
    String,
    Text,
    UniqueConstraint,
    Uuid,
    func,
)
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column

NAMING_CONVENTION = {
    "ix": "ix_%(column_0_label)s",
    "uq": "uq_%(table_name)s_%(column_0_name)s",
    "ck": "ck_%(table_name)s_%(constraint_name)s",
    "fk": "fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s",
    "pk": "pk_%(table_name)s",
}


class Base(DeclarativeBase):
    metadata = MetaData(naming_convention=NAMING_CONVENTION)


class DatasetSource(Base):
    __tablename__ = "dataset_source"
    __table_args__ = (
        CheckConstraint(
            "approval_status IN ('approved', 'pending_mentor_approval', "
            "'identified_not_snapshotted', 'rejected')",
            name="approval_status",
        ),
    )

    id: Mapped[str] = mapped_column(String(120), primary_key=True)
    title: Mapped[str] = mapped_column(String(500))
    publisher: Mapped[str] = mapped_column(String(255))
    landing_page_url: Mapped[str | None] = mapped_column(Text)
    download_url: Mapped[str | None] = mapped_column(Text)
    licence: Mapped[str] = mapped_column(String(255))
    approval_status: Mapped[str] = mapped_column(String(40))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )


class DatasetVersion(Base):
    __tablename__ = "dataset_version"
    __table_args__ = (
        CheckConstraint(
            "status IN ('staged', 'active', 'rejected', 'superseded')",
            name="status",
        ),
    )

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    source_id: Mapped[str] = mapped_column(
        ForeignKey("dataset_source.id", ondelete="RESTRICT"), index=True
    )
    data_as_of: Mapped[str | None] = mapped_column(String(100))
    retrieved_at: Mapped[date | None] = mapped_column(Date)
    sha256: Mapped[str] = mapped_column(String(64), unique=True)
    snapshot_path: Mapped[str] = mapped_column(Text)
    status: Mapped[str] = mapped_column(String(20), default="staged")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class IngestionRun(Base):
    __tablename__ = "ingestion_run"
    __table_args__ = (
        CheckConstraint(
            "status IN ('running', 'succeeded', 'failed')",
            name="status",
        ),
        UniqueConstraint(
            "dataset_version_id",
            "pipeline_version",
            name="uq_ingestion_run_version_pipeline",
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    dataset_version_id: Mapped[int] = mapped_column(
        ForeignKey("dataset_version.id", ondelete="RESTRICT"), index=True
    )
    pipeline_version: Mapped[str] = mapped_column(String(50))
    status: Mapped[str] = mapped_column(String(20), default="running")
    started_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    rows_read: Mapped[int] = mapped_column(Integer, default=0)
    rows_loaded: Mapped[int] = mapped_column(Integer, default=0)
    rows_rejected: Mapped[int] = mapped_column(Integer, default=0)
    error_message: Mapped[str | None] = mapped_column(Text)


class DataQualityResult(Base):
    __tablename__ = "data_quality_result"
    __table_args__ = (
        CheckConstraint("severity IN ('info', 'warning', 'error')", name="severity"),
        CheckConstraint("status IN ('passed', 'failed')", name="status"),
        UniqueConstraint(
            "ingestion_run_id",
            "rule_code",
            name="uq_data_quality_result_run_rule",
        ),
    )

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    ingestion_run_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("ingestion_run.id", ondelete="CASCADE"), index=True
    )
    rule_code: Mapped[str] = mapped_column(String(100))
    severity: Mapped[str] = mapped_column(String(20))
    status: Mapped[str] = mapped_column(String(20))
    affected_rows: Mapped[int] = mapped_column(Integer, default=0)
    details: Mapped[dict[str, Any]] = mapped_column(JSON, default=dict)


class MortalityObservation(Base):
    __tablename__ = "mortality_observation"
    __table_args__ = (
        UniqueConstraint(
            "dataset_version_id",
            "observation_date",
            "sex",
            "ethnicity",
            name="uq_mortality_observation_natural_key",
        ),
        CheckConstraint("sex IN ('both', 'female', 'male')", name="sex"),
        CheckConstraint("death_count IS NULL OR death_count >= 0", name="death_count"),
        CheckConstraint(
            "rate_per_thousand IS NULL OR rate_per_thousand >= 0",
            name="rate_per_thousand",
        ),
        Index(
            "ix_mortality_lookup",
            "dataset_version_id",
            "sex",
            "ethnicity",
            "observation_date",
        ),
    )

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    dataset_version_id: Mapped[int] = mapped_column(
        ForeignKey("dataset_version.id", ondelete="CASCADE")
    )
    observation_date: Mapped[date] = mapped_column(Date)
    sex: Mapped[str] = mapped_column(String(10))
    ethnicity: Mapped[str] = mapped_column(String(50))
    death_count: Mapped[Decimal | None] = mapped_column(Numeric(18, 3))
    rate_per_thousand: Mapped[Decimal | None] = mapped_column(Numeric(12, 4))


class FeatureSourceLink(Base):
    __tablename__ = "feature_source_link"

    source_id: Mapped[str] = mapped_column(
        ForeignKey("dataset_source.id", ondelete="CASCADE"), primary_key=True
    )
    feature_id: Mapped[str] = mapped_column(String(120), primary_key=True)
    enabled: Mapped[bool] = mapped_column(Boolean, default=False)


class EvidenceRule(Base):
    __tablename__ = "evidence_rule"
    __table_args__ = (
        CheckConstraint(
            "operator IN ('eq', 'ne', 'gt', 'gte', 'lt', 'lte', 'between')",
            name="operator",
        ),
    )

    id: Mapped[str] = mapped_column(String(120), primary_key=True)
    lifestyle_area: Mapped[str] = mapped_column(String(80), index=True)
    input_field: Mapped[str] = mapped_column(String(120))
    operator: Mapped[str] = mapped_column(String(20))
    comparison_value: Mapped[Any] = mapped_column(JSON)
    title: Mapped[str] = mapped_column(String(255))
    explanation: Mapped[str] = mapped_column(Text)
    associated_conditions: Mapped[list[str]] = mapped_column(JSON, default=list)
    source_id: Mapped[str] = mapped_column(
        ForeignKey("dataset_source.id", ondelete="RESTRICT"), index=True
    )
    enabled: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )


class Recommendation(Base):
    __tablename__ = "recommendation"
    __table_args__ = (UniqueConstraint("rule_id", name="uq_recommendation_rule_id"),)

    id: Mapped[str] = mapped_column(String(120), primary_key=True)
    rule_id: Mapped[str] = mapped_column(
        ForeignKey("evidence_rule.id", ondelete="RESTRICT"), index=True
    )
    title: Mapped[str] = mapped_column(String(255))
    explanation: Mapped[str] = mapped_column(Text)
    steps: Mapped[list[str]] = mapped_column(JSON, default=list)
    source_id: Mapped[str] = mapped_column(
        ForeignKey("dataset_source.id", ondelete="RESTRICT"), index=True
    )
    enabled: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )
