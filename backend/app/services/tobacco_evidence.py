import math
from dataclasses import dataclass, field
from pathlib import Path
from zipfile import BadZipFile

from openpyxl import load_workbook
from openpyxl.utils.exceptions import InvalidFileException
from pypdf import PdfReader
from pypdf.errors import PdfReadError

from app.models.assessment import (
    LifestyleFlag,
    PopulationStatistic,
    Recommendation,
    TobaccoUse,
)
from app.services.source_registry import SourceRegistry

TOBACCO_GUIDANCE_FEATURE = "tobacco_lifestyle_guidance"
HEART_DISEASE_CONTEXT_FEATURE = "tobacco_heart_disease_context"
TOBACCO_HEALTH_SOURCE_ID = "who-tobacco-health-effects-2019"
TOBACCO_CESSATION_SOURCE_ID = "who-tobacco-cessation-guideline-2024"
GHE_SOURCE_ID = "who-global-health-estimates-2021"
EXPECTED_GHE_ROWS = 661
EXPECTED_GHE_COLUMNS = 384
EXPECTED_GHE_SOURCE_VALUE_THOUSANDS = 41.505511568815798
TOBACCO_HARM_MARKERS = (
    "heart attack, stroke",
    "lung cancer",
    "chronic obstructive pulmonary disease",
)
TOBACCO_CESSATION_MARKERS = (
    "who clinical treatment guideline for tobacco cessation in adults",
    "behavioural support",
)


@dataclass(frozen=True)
class TobaccoEvidence:
    lifestyle_flags: tuple[LifestyleFlag, ...] = field(default_factory=tuple)
    population_statistics: tuple[PopulationStatistic, ...] = field(default_factory=tuple)
    recommendations: tuple[Recommendation, ...] = field(default_factory=tuple)


def tobacco_evidence(tobacco_use: TobaccoUse, registry: SourceRegistry) -> TobaccoEvidence:
    if tobacco_use != TobaccoUse.CURRENT:
        return TobaccoEvidence()

    guidance = registry.feature_availability(TOBACCO_GUIDANCE_FEATURE)
    if not guidance.available:
        return TobaccoEvidence()

    health_snapshot = registry.snapshot_for(TOBACCO_HEALTH_SOURCE_ID)
    cessation_snapshot = registry.snapshot_for(TOBACCO_CESSATION_SOURCE_ID)
    if not _is_expected_pdf(health_snapshot, TOBACCO_HARM_MARKERS, page_limit=1):
        return TobaccoEvidence()
    if not _is_expected_pdf(cessation_snapshot, TOBACCO_CESSATION_MARKERS, page_limit=12):
        return TobaccoEvidence()

    return TobaccoEvidence(
        lifestyle_flags=(_current_tobacco_flag(),),
        population_statistics=tuple(_heart_disease_statistics(registry)),
        recommendations=(_quit_plan(),),
    )


def _current_tobacco_flag() -> LifestyleFlag:
    return LifestyleFlag(
        id="current_tobacco_use",
        area="tobacco",
        title="Current tobacco use",
        explanation=(
            "You said you currently use tobacco. Tobacco can harm the heart, lungs and "
            "blood vessels, and can cause cancer."
        ),
        associated_conditions=[
            "Heart disease",
            "Stroke",
            "Lung disease",
            "Cancer",
        ],
        source_ids=[TOBACCO_HEALTH_SOURCE_ID],
        recommendation_id="make_a_quit_plan",
    )


def _quit_plan() -> Recommendation:
    return Recommendation(
        id="make_a_quit_plan",
        title="Make a quit plan",
        explanation=(
            "Choose a quit date, prepare for triggers and ask someone you trust or a "
            "quit-support service for help."
        ),
        steps=[],
        source_ids=[TOBACCO_CESSATION_SOURCE_ID],
    )


def _heart_disease_statistics(registry: SourceRegistry) -> list[PopulationStatistic]:
    availability = registry.feature_availability(HEART_DISEASE_CONTEXT_FEATURE)
    if not availability.available:
        return []

    snapshot = registry.snapshot_for(GHE_SOURCE_ID)
    if snapshot is None:
        return []

    source_value = _malaysia_ischaemic_heart_disease_thousands(snapshot)
    if source_value is None:
        return []

    estimated_deaths = source_value * 1000
    rounded_deaths = round(estimated_deaths, -2)
    display_value = f"about {rounded_deaths:,.0f}"
    return [
        PopulationStatistic(
            id="malaysia_ischaemic_heart_disease_deaths_2021",
            title="Heart disease in Malaysia",
            statement=(
                f"WHO estimated {display_value} deaths from ischaemic heart disease in "
                "Malaysia in 2021."
            ),
            geography="Malaysia",
            data_as_of="2021",
            value=estimated_deaths,
            display_value=display_value,
            unit="estimated deaths",
            source_ids=[GHE_SOURCE_ID],
            limitation="This is a population estimate. It does not predict your health.",
        )
    ]


def _is_expected_pdf(
    snapshot: Path | None,
    required_markers: tuple[str, ...],
    *,
    page_limit: int,
) -> bool:
    if snapshot is None:
        return False
    try:
        reader = PdfReader(snapshot, strict=True)
        if reader.is_encrypted or not reader.pages:
            return False
        text = " ".join((page.extract_text() or "").lower() for page in reader.pages[:page_limit])
        return all(marker in text for marker in required_markers)
    except (OSError, PdfReadError, TypeError, ValueError):
        return False


def _malaysia_ischaemic_heart_disease_thousands(snapshot: Path) -> float | None:
    try:
        workbook = load_workbook(snapshot, read_only=True, data_only=True, keep_links=False)
    except (BadZipFile, InvalidFileException, OSError, ValueError):
        return None

    try:
        if "All ages" not in workbook.sheetnames:
            return None
        worksheet = workbook["All ages"]
        if worksheet.max_row != EXPECTED_GHE_ROWS or worksheet.max_column != EXPECTED_GHE_COLUMNS:
            return None
        country_names = next(
            worksheet.iter_rows(min_row=7, max_row=7, values_only=True),
            None,
        )
        country_codes = next(
            worksheet.iter_rows(min_row=8, max_row=8, values_only=True),
            None,
        )
        if country_names is None or country_codes is None:
            return None

        malaysia_column = next(
            (
                index
                for index, (name, code) in enumerate(zip(country_names, country_codes, strict=True))
                if name == "Malaysia" and code == "MYS"
            ),
            None,
        )
        if malaysia_column is None:
            return None

        for row in worksheet.iter_rows(min_row=10, values_only=True):
            if len(row) <= malaysia_column:
                continue
            sex, cause_code, cause = row[0], row[1], row[5]
            if sex != "Persons" or cause_code != 1130 or cause != "Ischaemic heart disease":
                continue
            value = row[malaysia_column]
            if (
                isinstance(value, int | float)
                and value >= 0
                and math.isclose(
                    value,
                    EXPECTED_GHE_SOURCE_VALUE_THOUSANDS,
                    rel_tol=0,
                    abs_tol=1e-12,
                )
            ):
                return float(value)
            return None
    except (KeyError, TypeError, ValueError):
        return None
    finally:
        workbook.close()

    return None
