from decimal import Decimal
from enum import StrEnum
from typing import Annotated

from pydantic import Field, field_serializer, model_validator

from app.models.assessment import SavingsBehaviour
from app.models.common import StrictModel

Money = Annotated[
    Decimal,
    Field(ge=0, max_digits=12, decimal_places=2, allow_inf_nan=False),
]


class SavingsLabel(StrEnum):
    NET_SAVINGS = "net_savings"
    ADDITIONAL_INVESTMENT = "additional_investment"
    BREAK_EVEN = "break_even"


class SavingsRequest(StrictModel):
    behaviour: SavingsBehaviour
    current_weekly: Money
    target_weekly: Money
    replacement_weekly: Money

    @model_validator(mode="after")
    def target_does_not_exceed_current(self) -> "SavingsRequest":
        if self.target_weekly > self.current_weekly:
            raise ValueError("target_weekly cannot exceed current_weekly")
        return self


class PeriodAmounts(StrictModel):
    gross: Decimal
    replacement: Decimal
    net: Decimal

    @field_serializer("gross", "replacement", "net", when_used="json")
    def serialize_money(self, value: Decimal) -> float:
        return float(value)


class SavingsPeriods(StrictModel):
    weekly: PeriodAmounts
    monthly: PeriodAmounts
    annual: PeriodAmounts


class SavingsResponse(StrictModel):
    behaviour: SavingsBehaviour
    label: SavingsLabel
    periods: SavingsPeriods
