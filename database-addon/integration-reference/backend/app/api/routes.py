from fastapi import APIRouter, HTTPException, Request

from app.db.repositories import MortalityRepository
from app.main import APP_VERSION
from app.models.assessment import AssessmentRequest, AssessmentResponse
from app.models.population_trends import PopulationTrendsResponse
from app.models.savings import SavingsRequest, SavingsResponse
from app.models.source import SourcesResponse
from app.services.assessment import assess
from app.services.population_trends import population_trends as load_population_trends
from app.services.savings import calculate_savings
from app.services.source_registry import SourceRegistry

router = APIRouter(prefix="/api")


@router.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "version": APP_VERSION}


@router.get("/sources", response_model=SourcesResponse)
def sources(request: Request) -> SourcesResponse:
    registry: SourceRegistry = request.app.state.source_registry
    return registry.sources_response()


@router.get("/population-trends", response_model=PopulationTrendsResponse)
def population_trends(request: Request) -> PopulationTrendsResponse:
    registry: SourceRegistry = request.app.state.source_registry
    trends = load_population_trends(registry)
    if trends is None:
        raise HTTPException(
            status_code=503,
            detail="Population trends are unavailable.",
        )
    return trends


@router.post("/assessment", response_model=AssessmentResponse)
def assessment(payload: AssessmentRequest, request: Request) -> AssessmentResponse:
    registry: SourceRegistry = request.app.state.source_registry
    mortality_repository: MortalityRepository = request.app.state.mortality_repository
    return assess(payload, registry, mortality_repository)


@router.post("/savings", response_model=SavingsResponse)
def savings(payload: SavingsRequest) -> SavingsResponse:
    return calculate_savings(payload)
