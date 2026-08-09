import csv
import hashlib
import math
from collections.abc import Iterable
from dataclasses import dataclass
from datetime import date
from decimal import Decimal, InvalidOperation
from pathlib import Path

EXPECTED_COLUMNS = ("date", "sex", "ethnicity", "abs", "rate")
ALLOWED_SEX_VALUES = {"both", "female", "male"}


@dataclass(frozen=True)
class CleanMortalityRow:
    observation_date: date
    sex: str
    ethnicity: str
    death_count: Decimal | None
    rate_per_thousand: Decimal | None


@dataclass(frozen=True)
class QualityResult:
    rule_code: str
    severity: str
    status: str
    affected_rows: int
    details: dict[str, object]


@dataclass(frozen=True)
class MortalityValidationReport:
    rows: tuple[CleanMortalityRow, ...]
    quality_results: tuple[QualityResult, ...]
    actual_sha256: str

    @property
    def blocking_failure(self) -> bool:
        return any(
            result.severity == "error" and result.status == "failed"
            for result in self.quality_results
        )


def validate_mortality_snapshot(
    snapshot_path: Path,
    expected_sha256: str,
) -> MortalityValidationReport:
    actual_sha256 = hashlib.sha256(snapshot_path.read_bytes()).hexdigest()
    quality_results = [
        QualityResult(
            rule_code="checksum_match",
            severity="error",
            status="passed" if actual_sha256 == expected_sha256 else "failed",
            affected_rows=0 if actual_sha256 == expected_sha256 else 1,
            details={
                "expected_sha256": expected_sha256,
                "actual_sha256": actual_sha256,
            },
        )
    ]

    try:
        with snapshot_path.open(newline="", encoding="utf-8") as source_file:
            reader = csv.DictReader(source_file)
            actual_columns = tuple(reader.fieldnames or ())
            schema_matches = actual_columns == EXPECTED_COLUMNS
            quality_results.append(
                QualityResult(
                    rule_code="schema_match",
                    severity="error",
                    status="passed" if schema_matches else "failed",
                    affected_rows=0 if schema_matches else 1,
                    details={
                        "expected_columns": list(EXPECTED_COLUMNS),
                        "actual_columns": list(actual_columns),
                    },
                )
            )
            raw_rows = list(reader) if schema_matches else []
    except (csv.Error, OSError, UnicodeError) as error:
        quality_results.append(
            QualityResult(
                rule_code="file_readable",
                severity="error",
                status="failed",
                affected_rows=1,
                details={"error_type": type(error).__name__},
            )
        )
        return MortalityValidationReport(
            rows=(),
            quality_results=tuple(quality_results),
            actual_sha256=actual_sha256,
        )

    if not raw_rows and not _rule_passed(quality_results, "schema_match"):
        return MortalityValidationReport(
            rows=(),
            quality_results=tuple(quality_results),
            actual_sha256=actual_sha256,
        )

    clean_rows, invalid_rows = _clean_rows(raw_rows)
    duplicates = _duplicate_key_count(clean_rows)
    missing_measures = sum(
        row.death_count is None or row.rate_per_thousand is None for row in clean_rows
    )
    quality_results.extend(
        [
            QualityResult(
                rule_code="row_values_valid",
                severity="error",
                status="passed" if invalid_rows == 0 else "failed",
                affected_rows=invalid_rows,
                details={},
            ),
            QualityResult(
                rule_code="natural_key_unique",
                severity="error",
                status="passed" if duplicates == 0 else "failed",
                affected_rows=duplicates,
                details={"key": ["date", "sex", "ethnicity"]},
            ),
            QualityResult(
                rule_code="missing_measures",
                severity="warning",
                status="passed",
                affected_rows=missing_measures,
                details={"treatment": "preserved_as_null"},
            ),
            QualityResult(
                rule_code="row_count",
                severity="info",
                status="passed",
                affected_rows=0,
                details={"rows_read": len(raw_rows), "rows_valid": len(clean_rows)},
            ),
        ]
    )
    return MortalityValidationReport(
        rows=tuple(clean_rows),
        quality_results=tuple(quality_results),
        actual_sha256=actual_sha256,
    )


def _clean_rows(
    raw_rows: Iterable[dict[str, str | None]],
) -> tuple[list[CleanMortalityRow], int]:
    clean_rows: list[CleanMortalityRow] = []
    invalid_rows = 0
    for raw_row in raw_rows:
        try:
            sex = (raw_row["sex"] or "").strip()
            ethnicity = (raw_row["ethnicity"] or "").strip()
            if sex not in ALLOWED_SEX_VALUES or not ethnicity:
                raise ValueError("Invalid dimensions")
            clean_rows.append(
                CleanMortalityRow(
                    observation_date=date.fromisoformat((raw_row["date"] or "").strip()),
                    sex=sex,
                    ethnicity=ethnicity,
                    death_count=_optional_non_negative_decimal(raw_row["abs"]),
                    rate_per_thousand=_optional_non_negative_decimal(raw_row["rate"]),
                )
            )
        except (InvalidOperation, KeyError, TypeError, ValueError):
            invalid_rows += 1
    return clean_rows, invalid_rows


def _optional_non_negative_decimal(value: str | None) -> Decimal | None:
    normalized = (value or "").strip()
    if not normalized:
        return None
    decimal_value = Decimal(normalized)
    if not decimal_value.is_finite() or decimal_value < 0:
        raise ValueError("Numeric measures must be finite and non-negative")
    if not math.isfinite(float(decimal_value)):
        raise ValueError("Numeric measures must be finite")
    return decimal_value


def _duplicate_key_count(rows: Iterable[CleanMortalityRow]) -> int:
    seen: set[tuple[date, str, str]] = set()
    duplicates = 0
    for row in rows:
        key = (row.observation_date, row.sex, row.ethnicity)
        if key in seen:
            duplicates += 1
        seen.add(key)
    return duplicates


def _rule_passed(results: Iterable[QualityResult], rule_code: str) -> bool:
    return any(result.rule_code == rule_code and result.status == "passed" for result in results)
