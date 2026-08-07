from app.models.assessment import (
    AssessmentRequest,
    AssessmentResponse,
    SavingsBehaviour,
    TobaccoUse,
)
from app.services.mortality import mortality_context
from app.services.source_registry import SourceRegistry


def assess(request: AssessmentRequest, registry: SourceRegistry) -> AssessmentResponse:
    return AssessmentResponse(
        population_context=mortality_context(registry, request.dataset_sex),
        lifestyle_flags=[],
        recommendations=[],
        eligible_savings_behaviours=_eligible_savings(request),
    )


def _eligible_savings(request: AssessmentRequest) -> list[SavingsBehaviour]:
    answers = request.lifestyle_answers
    behaviours: list[SavingsBehaviour] = []
    if answers.tobacco_use == TobaccoUse.CURRENT:
        behaviours.append(SavingsBehaviour.TOBACCO_PRODUCTS)
    if answers.alcohol_days_per_week > 0:
        behaviours.append(SavingsBehaviour.ALCOHOL)
    if answers.sugary_drink_days_per_week > 0:
        behaviours.append(SavingsBehaviour.SUGARY_DRINKS)
    return behaviours
