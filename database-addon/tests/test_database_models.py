from sqlalchemy import CheckConstraint, UniqueConstraint

from app.db.models import Base

EXPECTED_TABLES = {
    "dataset_source",
    "dataset_version",
    "ingestion_run",
    "data_quality_result",
    "mortality_observation",
    "feature_source_link",
    "evidence_rule",
    "recommendation",
}


def test_database_metadata_contains_the_governed_tables() -> None:
    assert set(Base.metadata.tables) == EXPECTED_TABLES


def test_mortality_observation_has_natural_key_and_domain_checks() -> None:
    table = Base.metadata.tables["mortality_observation"]
    unique_constraints = {
        constraint.name
        for constraint in table.constraints
        if isinstance(constraint, UniqueConstraint)
    }
    check_constraints = {
        constraint.name
        for constraint in table.constraints
        if isinstance(constraint, CheckConstraint)
    }

    assert "uq_mortality_observation_natural_key" in unique_constraints
    assert {
        "ck_mortality_observation_sex",
        "ck_mortality_observation_death_count",
        "ck_mortality_observation_rate_per_thousand",
    } <= check_constraints


def test_ingestion_run_is_idempotent_per_dataset_and_pipeline_version() -> None:
    table = Base.metadata.tables["ingestion_run"]
    constraints = {
        constraint.name
        for constraint in table.constraints
        if isinstance(constraint, UniqueConstraint)
    }

    assert "uq_ingestion_run_version_pipeline" in constraints


def test_evidence_rule_has_a_governed_operator_and_source() -> None:
    table = Base.metadata.tables["evidence_rule"]
    check_constraints = {
        constraint.name
        for constraint in table.constraints
        if isinstance(constraint, CheckConstraint)
    }

    assert "ck_evidence_rule_operator" in check_constraints
    assert table.c.source_id.foreign_keys


def test_recommendation_maps_one_to_one_to_an_evidence_rule() -> None:
    table = Base.metadata.tables["recommendation"]
    constraints = {
        constraint.name
        for constraint in table.constraints
        if isinstance(constraint, UniqueConstraint)
    }

    assert "uq_recommendation_rule_id" in constraints
    assert table.c.rule_id.foreign_keys
    assert table.c.source_id.foreign_keys
