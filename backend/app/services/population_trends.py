import csv
import math
from datetime import date

from app.models.population_trends import (
    PopulationTrendSeries,
    PopulationTrendsResponse,
    TrendPoint,
)
from app.services.source_registry import SourceRegistry

FEATURE_ID = "general_mortality_context"
EXPECTED_COLUMNS = {"date", "sex", "ethnicity", "abs", "rate"}
TREND_SEXES = ("female", "male", "both")


def population_trends(registry: SourceRegistry) -> PopulationTrendsResponse | None:
    availability = registry.feature_availability(FEATURE_ID)
    source_id = availability.source_ids[0] if availability.source_ids else None
    if not availability.available or source_id is None:
        return None

    snapshot_path = registry.snapshot_for(source_id)
    source = registry.attribution_for(source_id)
    if snapshot_path is None or source is None:
        return None

    try:
        with snapshot_path.open(newline="", encoding="utf-8") as source_file:
            reader = csv.DictReader(source_file)
            if reader.fieldnames is None or not EXPECTED_COLUMNS.issubset(reader.fieldnames):
                return None
            parsed_rows = []
            for row in reader:
                parsed = _parse_row(row)
                if parsed is not None:
                    parsed_rows.append(parsed)

        if not parsed_rows:
            return None

        trend_rows: dict[str, list[TrendPoint]] = {sex: [] for sex in TREND_SEXES}
        seen_trends: set[tuple[str, int]] = set()
        for row_date, sex, ethnicity, absolute, rate in parsed_rows:
            if ethnicity != "overall":
                continue
            key = (sex, row_date.year)
            if key in seen_trends:
                return None
            seen_trends.add(key)
            trend_rows[sex].append(TrendPoint(year=row_date.year, abs=absolute, rate=rate))

        for points in trend_rows.values():
            points.sort(key=lambda point: point.year)
        year_sets = [{point.year for point in trend_rows[sex]} for sex in TREND_SEXES]
        if not all(year_sets) or len({frozenset(years) for years in year_sets}) != 1:
            return None

        latest_date = max(row_date for row_date, sex, *_rest in parsed_rows if sex == "both")
        ethnicity_rates = {
            ethnicity: rate
            for row_date, sex, ethnicity, _absolute, rate in parsed_rows
            if row_date == latest_date and sex == "both"
        }
        if "overall" not in ethnicity_rates:
            return None

        trend_years = sorted(year_sets[0])

        return PopulationTrendsResponse(
            trend=PopulationTrendSeries(**trend_rows),
            trendStartYear=trend_years[0],
            trendEndYear=trend_years[-1],
            ethnicityYear=latest_date.year,
            ethnicityRates=ethnicity_rates,
            source=source,
        )
    except (csv.Error, KeyError, OSError, TypeError, ValueError):
        return None


def _parse_row(
    row: dict[str, str | None],
) -> tuple[date, str, str, float, float] | None:
    row_date = date.fromisoformat(_required(row, "date"))
    sex = _required(row, "sex")
    ethnicity = _required(row, "ethnicity")
    if sex not in TREND_SEXES:
        raise ValueError("Unsupported dataset sex")
    absolute_value = row.get("abs")
    rate_value = row.get("rate")
    if not absolute_value or not absolute_value.strip():
        if ethnicity != "overall" and (not rate_value or not rate_value.strip()):
            return None
        raise ValueError("Missing mortality count")
    if not rate_value or not rate_value.strip():
        raise ValueError("Missing mortality rate")
    absolute = float(absolute_value)
    rate = float(rate_value)
    if not math.isfinite(absolute) or not math.isfinite(rate):
        raise ValueError("Non-finite mortality value")
    if absolute < 0 or rate < 0:
        raise ValueError("Negative mortality value")
    return row_date, sex, ethnicity, absolute, rate


def _required(row: dict[str, str | None], key: str) -> str:
    value = row.get(key)
    if value is None or not value.strip():
        raise ValueError(f"Missing {key}")
    return value
