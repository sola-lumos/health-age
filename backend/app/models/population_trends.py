from typing import Annotated

from pydantic import Field, FiniteFloat

from app.models.common import StrictModel
from app.models.source import SourceAttribution


class TrendPoint(StrictModel):
    year: Annotated[int, Field(ge=1900, le=2100, strict=True)]
    absolute: Annotated[FiniteFloat, Field(alias="abs", ge=0)]
    rate: Annotated[FiniteFloat, Field(ge=0)]


class PopulationTrendSeries(StrictModel):
    female: list[TrendPoint]
    male: list[TrendPoint]
    both: list[TrendPoint]


class PopulationTrendsResponse(StrictModel):
    trend: PopulationTrendSeries
    trend_start_year: Annotated[int, Field(alias="trendStartYear", ge=1900, le=2100, strict=True)]
    trend_end_year: Annotated[int, Field(alias="trendEndYear", ge=1900, le=2100, strict=True)]
    ethnicity_year: Annotated[int, Field(alias="ethnicityYear", ge=1900, le=2100, strict=True)]
    ethnicity_rates: dict[str, FiniteFloat] = Field(alias="ethnicityRates")
    source: SourceAttribution
