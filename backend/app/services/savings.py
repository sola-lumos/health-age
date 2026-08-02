from decimal import ROUND_HALF_UP, Decimal

from app.models.savings import (
    PeriodAmounts,
    SavingsLabel,
    SavingsPeriods,
    SavingsRequest,
    SavingsResponse,
)

CENT = Decimal("0.01")
MONTHLY_FACTOR = Decimal(52) / Decimal(12)
ANNUAL_FACTOR = Decimal(52)


def calculate_savings(request: SavingsRequest) -> SavingsResponse:
    weekly_gross = _money(request.current_weekly - request.target_weekly)
    weekly_replacement = _money(request.replacement_weekly)
    weekly_net = _money(weekly_gross - weekly_replacement)

    if weekly_net > 0:
        label = SavingsLabel.NET_SAVINGS
    elif weekly_net < 0:
        label = SavingsLabel.ADDITIONAL_INVESTMENT
    else:
        label = SavingsLabel.BREAK_EVEN

    return SavingsResponse(
        behaviour=request.behaviour,
        label=label,
        periods=SavingsPeriods(
            weekly=_period(weekly_gross, weekly_replacement, weekly_net, Decimal(1)),
            monthly=_period(weekly_gross, weekly_replacement, weekly_net, MONTHLY_FACTOR),
            annual=_period(weekly_gross, weekly_replacement, weekly_net, ANNUAL_FACTOR),
        ),
    )


def _period(
    gross: Decimal,
    replacement: Decimal,
    net: Decimal,
    factor: Decimal,
) -> PeriodAmounts:
    return PeriodAmounts(
        gross=_money(gross * factor),
        replacement=_money(replacement * factor),
        net=_money(net * factor),
    )


def _money(value: Decimal) -> Decimal:
    return value.quantize(CENT, rounding=ROUND_HALF_UP)
