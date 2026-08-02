import csv
import math
from datetime import date

from app.models.assessment import DatasetSex, PopulationContext
from app.services.source_registry import SourceRegistry

CONTEXT_TITLE = "Malaysia crude death rate by sex"
CONTEXT_LIMITATION = (
    "This is an all-age population rate. It is not an age-specific cause ranking, "
    "diagnosis, or personal risk estimate."
)


def mortality_context(
    registry: SourceRegistry,
    dataset_sex: DatasetSex,
) -> PopulationContext:
    availability = registry.feature_availability("general_mortality_context")
    source_id = availability.source_ids[0] if availability.source_ids else None
    if not availability.available or source_id is None:
        return _unavailable(source_id=source_id, reason=availability.reason)

    snapshot_path = registry.snapshot_for(source_id)
    if snapshot_path is None:
        return _unavailable(
            source_id=source_id,
            reason="The verified population snapshot is unavailable.",
        )

    try:
        with snapshot_path.open(newline="", encoding="utf-8") as source_file:
            rows = [
                row
                for row in csv.DictReader(source_file)
                if row.get("sex") == dataset_sex.value and row.get("ethnicity") == "overall"
            ]
        dated_rows = [(date.fromisoformat(row["date"]), row) for row in rows]
        latest_date, latest = max(dated_rows, key=lambda item: item[0])
        rate = float(latest["rate"])
        if not math.isfinite(rate):
            raise ValueError("Non-finite mortality rate")
    except (csv.Error, KeyError, OSError, TypeError, ValueError):
        return _unavailable(
            source_id=source_id,
            reason="The verified population snapshot could not be interpreted.",
        )

    return PopulationContext(
        status="available",
        title=CONTEXT_TITLE,
        summary=(
            f"In {latest_date.year}, Malaysia's crude all-age death rate for the "
            f"{dataset_sex.value} population was {rate:g} per 1,000 people."
        ),
        value=rate,
        unit="deaths per 1,000 population",
        data_as_of=latest_date.isoformat(),
        source_id=source_id,
        limitation=CONTEXT_LIMITATION,
        reason=None,
    )


def _unavailable(source_id: str | None, reason: str) -> PopulationContext:
    return PopulationContext(
        status="unavailable",
        title=CONTEXT_TITLE,
        summary=None,
        value=None,
        unit=None,
        data_as_of=None,
        source_id=source_id,
        limitation=CONTEXT_LIMITATION,
        reason=reason,
    )
