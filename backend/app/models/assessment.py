from enum import StrEnum
from typing import Annotated, Literal

from pydantic import Field, FiniteFloat

from app.models.common import FrozenStrictModel, StrictModel


class DatasetSex(StrEnum):
    FEMALE = "female"
    MALE = "male"


class TobaccoUse(StrEnum):
    NEVER = "never"
    FORMER = "former"
    CURRENT = "current"


class SavingsBehaviour(StrEnum):
    TOBACCO_PRODUCTS = "tobacco_products"
    ALCOHOL = "alcohol"
    SUGARY_DRINKS = "sugary_drinks"


DayCount = Annotated[int, Field(ge=0, le=7, strict=True)]


class LifestyleAnswers(StrictModel):
    tobacco_use: TobaccoUse
    alcohol_days_per_week: DayCount
    physical_activity_days_per_week: DayCount
    fruit_vegetable_servings_per_day: Annotated[FiniteFloat, Field(ge=0, le=20)]
    sugary_drink_days_per_week: DayCount


class AssessmentRequest(StrictModel):
    age: Annotated[int, Field(ge=40, le=60, strict=True)]
    dataset_sex: DatasetSex
    lifestyle_answers: LifestyleAnswers


class PopulationContext(StrictModel):
    status: Literal["available", "unavailable"]
    title: str
    summary: str | None
    value: float | None
    unit: str | None
    data_as_of: str | None
    source_id: str | None
    limitation: str


class LifestyleFlag(FrozenStrictModel):
    id: str
    area: str
    title: str
    explanation: str
    associated_conditions: tuple[str, ...]
    source_ids: tuple[str, ...]
    recommendation_id: str


class PopulationStatistic(FrozenStrictModel):
    id: str
    title: str
    statement: str
    geography: str
    data_as_of: str
    value: FiniteFloat
    display_value: str
    unit: str
    source_ids: tuple[str, ...]
    limitation: str


class Recommendation(FrozenStrictModel):
    id: str
    title: str
    explanation: str
    steps: tuple[str, ...]
    source_ids: tuple[str, ...]


class AssessmentResponse(StrictModel):
    population_context: PopulationContext
    lifestyle_flags: list[LifestyleFlag]
    population_statistics: list[PopulationStatistic]
    recommendations: list[Recommendation]
    eligible_savings_behaviours: list[SavingsBehaviour]
