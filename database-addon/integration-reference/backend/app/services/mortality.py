import math

from app.db.repositories import MortalityRepository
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
    repository: MortalityRepository,
) -> PopulationContext:
    availability = registry.feature_availability("general_mortality_context")
    source_id = availability.source_ids[0] if availability.source_ids else None
    if not availability.available or source_id is None:
        return _unavailable(source_id=source_id)

    record = repository.latest_overall_rate(source_id, dataset_sex.value)
    if record is None:
        return _unavailable(source_id=source_id)
    rate = float(record.rate_per_thousand)
    if not math.isfinite(rate):
        return _unavailable(source_id=source_id)

    return PopulationContext(
        status="available",
        title=CONTEXT_TITLE,
        summary=(
            f"In {record.observation_date.year}, Malaysia's crude all-age death rate for the "
            f"{dataset_sex.value} population was {rate:g} per 1,000 people."
        ),
        value=rate,
        unit="deaths per 1,000 population",
        data_as_of=record.observation_date.isoformat(),
        source_id=source_id,
        limitation=CONTEXT_LIMITATION,
    )


def _unavailable(source_id: str | None) -> PopulationContext:
    return PopulationContext(
        status="unavailable",
        title=CONTEXT_TITLE,
        summary=None,
        value=None,
        unit=None,
        data_as_of=None,
        source_id=source_id,
        limitation=CONTEXT_LIMITATION,
    )
