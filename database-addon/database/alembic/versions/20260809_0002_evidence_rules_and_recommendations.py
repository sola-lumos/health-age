"""Add governed evidence rules and recommendations.

Revision ID: 20260809_0002
Revises: 20260809_0001
Create Date: 2026-08-09
"""

from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op

revision: str = "20260809_0002"
down_revision: str | None = "20260809_0001"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "evidence_rule",
        sa.Column("id", sa.String(length=120), nullable=False),
        sa.Column("lifestyle_area", sa.String(length=80), nullable=False),
        sa.Column("input_field", sa.String(length=120), nullable=False),
        sa.Column("operator", sa.String(length=20), nullable=False),
        sa.Column("comparison_value", sa.JSON(), nullable=False),
        sa.Column("title", sa.String(length=255), nullable=False),
        sa.Column("explanation", sa.Text(), nullable=False),
        sa.Column("associated_conditions", sa.JSON(), nullable=False),
        sa.Column("source_id", sa.String(length=120), nullable=False),
        sa.Column("enabled", sa.Boolean(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.CheckConstraint(
            "operator IN ('eq', 'ne', 'gt', 'gte', 'lt', 'lte', 'between')",
            name=op.f("ck_evidence_rule_operator"),
        ),
        sa.ForeignKeyConstraint(
            ["source_id"],
            ["dataset_source.id"],
            name="fk_evidence_rule_source_id_dataset_source",
            ondelete="RESTRICT",
        ),
        sa.PrimaryKeyConstraint("id", name="pk_evidence_rule"),
    )
    op.create_index("ix_evidence_rule_lifestyle_area", "evidence_rule", ["lifestyle_area"])
    op.create_index("ix_evidence_rule_source_id", "evidence_rule", ["source_id"])

    op.create_table(
        "recommendation",
        sa.Column("id", sa.String(length=120), nullable=False),
        sa.Column("rule_id", sa.String(length=120), nullable=False),
        sa.Column("title", sa.String(length=255), nullable=False),
        sa.Column("explanation", sa.Text(), nullable=False),
        sa.Column("steps", sa.JSON(), nullable=False),
        sa.Column("source_id", sa.String(length=120), nullable=False),
        sa.Column("enabled", sa.Boolean(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.ForeignKeyConstraint(
            ["rule_id"],
            ["evidence_rule.id"],
            name="fk_recommendation_rule_id_evidence_rule",
            ondelete="RESTRICT",
        ),
        sa.ForeignKeyConstraint(
            ["source_id"],
            ["dataset_source.id"],
            name="fk_recommendation_source_id_dataset_source",
            ondelete="RESTRICT",
        ),
        sa.PrimaryKeyConstraint("id", name="pk_recommendation"),
        sa.UniqueConstraint("rule_id", name="uq_recommendation_rule_id"),
    )
    op.create_index("ix_recommendation_rule_id", "recommendation", ["rule_id"])
    op.create_index("ix_recommendation_source_id", "recommendation", ["source_id"])


def downgrade() -> None:
    op.drop_index("ix_recommendation_source_id", table_name="recommendation")
    op.drop_index("ix_recommendation_rule_id", table_name="recommendation")
    op.drop_table("recommendation")
    op.drop_index("ix_evidence_rule_source_id", table_name="evidence_rule")
    op.drop_index("ix_evidence_rule_lifestyle_area", table_name="evidence_rule")
    op.drop_table("evidence_rule")
