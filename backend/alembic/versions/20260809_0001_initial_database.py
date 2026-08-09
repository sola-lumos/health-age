"""Create governed dataset tables.

Revision ID: 20260809_0001
Revises: None
Create Date: 2026-08-09
"""

from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op

revision: str = "20260809_0001"
down_revision: str | None = None
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "dataset_source",
        sa.Column("id", sa.String(length=120), nullable=False),
        sa.Column("title", sa.String(length=500), nullable=False),
        sa.Column("publisher", sa.String(length=255), nullable=False),
        sa.Column("landing_page_url", sa.Text(), nullable=True),
        sa.Column("download_url", sa.Text(), nullable=True),
        sa.Column("licence", sa.String(length=255), nullable=False),
        sa.Column("approval_status", sa.String(length=40), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.CheckConstraint(
            "approval_status IN ('approved', 'pending_mentor_approval', "
            "'identified_not_snapshotted', 'rejected')",
            name=op.f("ck_dataset_source_approval_status"),
        ),
        sa.PrimaryKeyConstraint("id", name="pk_dataset_source"),
    )
    op.create_table(
        "dataset_version",
        sa.Column("id", sa.BigInteger(), autoincrement=True, nullable=False),
        sa.Column("source_id", sa.String(length=120), nullable=False),
        sa.Column("data_as_of", sa.String(length=100), nullable=True),
        sa.Column("retrieved_at", sa.Date(), nullable=True),
        sa.Column("sha256", sa.String(length=64), nullable=False),
        sa.Column("snapshot_path", sa.Text(), nullable=False),
        sa.Column("status", sa.String(length=20), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.CheckConstraint(
            "status IN ('staged', 'active', 'rejected', 'superseded')",
            name=op.f("ck_dataset_version_status"),
        ),
        sa.ForeignKeyConstraint(
            ["source_id"], ["dataset_source.id"], name="fk_dataset_version_source_id_dataset_source"
        ),
        sa.PrimaryKeyConstraint("id", name="pk_dataset_version"),
        sa.UniqueConstraint("sha256", name="uq_dataset_version_sha256"),
    )
    op.create_index("ix_dataset_version_source_id", "dataset_version", ["source_id"])
    op.create_table(
        "feature_source_link",
        sa.Column("source_id", sa.String(length=120), nullable=False),
        sa.Column("feature_id", sa.String(length=120), nullable=False),
        sa.Column("enabled", sa.Boolean(), nullable=False),
        sa.ForeignKeyConstraint(
            ["source_id"],
            ["dataset_source.id"],
            name="fk_feature_source_link_source_id_dataset_source",
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("source_id", "feature_id", name="pk_feature_source_link"),
    )
    op.create_table(
        "ingestion_run",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("dataset_version_id", sa.BigInteger(), nullable=False),
        sa.Column("pipeline_version", sa.String(length=50), nullable=False),
        sa.Column("status", sa.String(length=20), nullable=False),
        sa.Column("started_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.Column("completed_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("rows_read", sa.Integer(), nullable=False),
        sa.Column("rows_loaded", sa.Integer(), nullable=False),
        sa.Column("rows_rejected", sa.Integer(), nullable=False),
        sa.Column("error_message", sa.Text(), nullable=True),
        sa.CheckConstraint(
            "status IN ('running', 'succeeded', 'failed')",
            name=op.f("ck_ingestion_run_status"),
        ),
        sa.ForeignKeyConstraint(
            ["dataset_version_id"],
            ["dataset_version.id"],
            name="fk_ingestion_run_dataset_version_id_dataset_version",
        ),
        sa.PrimaryKeyConstraint("id", name="pk_ingestion_run"),
        sa.UniqueConstraint(
            "dataset_version_id",
            "pipeline_version",
            name="uq_ingestion_run_version_pipeline",
        ),
    )
    op.create_index("ix_ingestion_run_dataset_version_id", "ingestion_run", ["dataset_version_id"])
    op.create_table(
        "mortality_observation",
        sa.Column("id", sa.BigInteger(), autoincrement=True, nullable=False),
        sa.Column("dataset_version_id", sa.BigInteger(), nullable=False),
        sa.Column("observation_date", sa.Date(), nullable=False),
        sa.Column("sex", sa.String(length=10), nullable=False),
        sa.Column("ethnicity", sa.String(length=50), nullable=False),
        sa.Column("death_count", sa.Numeric(precision=18, scale=3), nullable=True),
        sa.Column("rate_per_thousand", sa.Numeric(precision=12, scale=4), nullable=True),
        sa.CheckConstraint(
            "sex IN ('both', 'female', 'male')",
            name=op.f("ck_mortality_observation_sex"),
        ),
        sa.CheckConstraint(
            "death_count IS NULL OR death_count >= 0",
            name=op.f("ck_mortality_observation_death_count"),
        ),
        sa.CheckConstraint(
            "rate_per_thousand IS NULL OR rate_per_thousand >= 0",
            name=op.f("ck_mortality_observation_rate_per_thousand"),
        ),
        sa.ForeignKeyConstraint(
            ["dataset_version_id"],
            ["dataset_version.id"],
            name="fk_mortality_observation_dataset_version_id_dataset_version",
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id", name="pk_mortality_observation"),
        sa.UniqueConstraint(
            "dataset_version_id",
            "observation_date",
            "sex",
            "ethnicity",
            name="uq_mortality_observation_natural_key",
        ),
    )
    op.create_index(
        "ix_mortality_lookup",
        "mortality_observation",
        ["dataset_version_id", "sex", "ethnicity", "observation_date"],
    )
    op.create_table(
        "data_quality_result",
        sa.Column("id", sa.BigInteger(), autoincrement=True, nullable=False),
        sa.Column("ingestion_run_id", sa.Uuid(), nullable=False),
        sa.Column("rule_code", sa.String(length=100), nullable=False),
        sa.Column("severity", sa.String(length=20), nullable=False),
        sa.Column("status", sa.String(length=20), nullable=False),
        sa.Column("affected_rows", sa.Integer(), nullable=False),
        sa.Column("details", sa.JSON(), nullable=False),
        sa.CheckConstraint(
            "severity IN ('info', 'warning', 'error')",
            name=op.f("ck_data_quality_result_severity"),
        ),
        sa.CheckConstraint(
            "status IN ('passed', 'failed')",
            name=op.f("ck_data_quality_result_status"),
        ),
        sa.ForeignKeyConstraint(
            ["ingestion_run_id"],
            ["ingestion_run.id"],
            name="fk_data_quality_result_ingestion_run_id_ingestion_run",
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id", name="pk_data_quality_result"),
        sa.UniqueConstraint(
            "ingestion_run_id",
            "rule_code",
            name="uq_data_quality_result_run_rule",
        ),
    )
    op.create_index(
        "ix_data_quality_result_ingestion_run_id",
        "data_quality_result",
        ["ingestion_run_id"],
    )


def downgrade() -> None:
    op.drop_index("ix_data_quality_result_ingestion_run_id", table_name="data_quality_result")
    op.drop_table("data_quality_result")
    op.drop_index("ix_mortality_lookup", table_name="mortality_observation")
    op.drop_table("mortality_observation")
    op.drop_index("ix_ingestion_run_dataset_version_id", table_name="ingestion_run")
    op.drop_table("ingestion_run")
    op.drop_table("feature_source_link")
    op.drop_index("ix_dataset_version_source_id", table_name="dataset_version")
    op.drop_table("dataset_version")
    op.drop_table("dataset_source")
