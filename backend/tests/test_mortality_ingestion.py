import hashlib
from pathlib import Path

from app.ingestion.mortality import validate_mortality_snapshot

PROJECT_SNAPSHOT = (
    Path(__file__).resolve().parents[1] / "datasets" / "raw" / "death_sex_ethnic_2024.csv"
)
PROJECT_SHA256 = "3e797f3257057678a59f1dc1cce0dcec4d0f4579030a88aee019b3b9b8e90dde"


def test_project_snapshot_cleans_to_expected_profile() -> None:
    report = validate_mortality_snapshot(PROJECT_SNAPSHOT, PROJECT_SHA256)

    assert report.blocking_failure is False
    assert len(report.rows) == 525
    assert (
        sum(row.death_count is None and row.rate_per_thousand is None for row in report.rows) == 12
    )
    assert min(row.observation_date for row in report.rows).year == 2000
    assert max(row.observation_date for row in report.rows).year == 2024
    quality = {result.rule_code: result for result in report.quality_results}
    assert quality["natural_key_unique"].affected_rows == 0
    assert quality["missing_measures"].affected_rows == 12


def test_checksum_mismatch_is_a_blocking_failure(tmp_path: Path) -> None:
    snapshot = tmp_path / "mortality.csv"
    snapshot.write_text(
        "date,sex,ethnicity,abs,rate\n2024-01-01,female,overall,85126,5.3\n",
        encoding="utf-8",
    )

    report = validate_mortality_snapshot(snapshot, "0" * 64)

    assert report.blocking_failure is True
    checksum = next(
        result for result in report.quality_results if result.rule_code == "checksum_match"
    )
    assert checksum.status == "failed"


def test_invalid_rows_and_duplicates_are_blocking(tmp_path: Path) -> None:
    snapshot = tmp_path / "mortality.csv"
    contents = (
        "date,sex,ethnicity,abs,rate\n"
        "2024-01-01,female,overall,85126,5.3\n"
        "2024-01-01,female,overall,85126,5.3\n"
        "2024-01-01,unknown,overall,-1,NaN\n"
    )
    snapshot.write_text(contents, encoding="utf-8")

    report = validate_mortality_snapshot(
        snapshot,
        hashlib.sha256(contents.encode()).hexdigest(),
    )

    assert report.blocking_failure is True
    quality = {result.rule_code: result for result in report.quality_results}
    assert quality["row_values_valid"].affected_rows == 1
    assert quality["natural_key_unique"].affected_rows == 1


def test_missing_official_measures_are_preserved_as_null(tmp_path: Path) -> None:
    snapshot = tmp_path / "mortality.csv"
    contents = "date,sex,ethnicity,abs,rate\n2024-01-01,both,other_citizen,,\n"
    snapshot.write_text(contents, encoding="utf-8")

    report = validate_mortality_snapshot(
        snapshot,
        hashlib.sha256(contents.encode()).hexdigest(),
    )

    assert report.blocking_failure is False
    assert report.rows[0].death_count is None
    assert report.rows[0].rate_per_thousand is None
