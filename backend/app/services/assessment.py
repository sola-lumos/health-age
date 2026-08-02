from app.models.assessment import (
    AssessmentRequest,
    AssessmentResponse,
    SavingsBehaviour,
    TobaccoUse,
    UnavailableFeature,
)
from app.services.mortality import mortality_context
from app.services.source_registry import FeatureAvailability, SourceRegistry

_GATED_FEATURES = (
    (
        "age_sex_cause_context",
        "Age-and-sex cause-of-death context",
        "Age-and-sex cause context remains unavailable until its non-commercial licence "
        "is accepted by the mentor and a verified snapshot is registered.",
    ),
    (
        "lifestyle_evidence_rules",
        "Lifestyle evidence rules",
        "Lifestyle flags remain unavailable until the mentor accepts the candidate evidence "
        "licence and verified rules are registered.",
    ),
    (
        "lifestyle_recommendations",
        "Evidence-linked recommendations",
        "Health recommendations remain unavailable until the mentor accepts the candidate "
        "guideline licence and verified recommendation content is registered.",
    ),
)


def assess(request: AssessmentRequest, registry: SourceRegistry) -> AssessmentResponse:
    return AssessmentResponse(
        population_context=mortality_context(registry, request.dataset_sex),
        lifestyle_flags=[],
        recommendations=[],
        unavailable_features=[
            _unavailable_feature(feature_id, title, explanation, registry)
            for feature_id, title, explanation in _GATED_FEATURES
        ],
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


def _unavailable_feature(
    feature_id: str,
    title: str,
    explanation: str,
    registry: SourceRegistry,
) -> UnavailableFeature:
    availability: FeatureAvailability = registry.feature_availability(feature_id)
    if availability.available:
        explanation = (
            "The source gate is open, but no verified rule or recommendation snapshot "
            "implementation is registered. The feature remains disabled."
        )
    return UnavailableFeature(
        id=feature_id,
        title=title,
        explanation=explanation,
        source_ids=availability.source_ids,
    )
