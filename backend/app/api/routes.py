from fastapi import APIRouter, Request

from app.main import APP_VERSION
from app.models.assessment import AssessmentRequest, AssessmentResponse
from app.models.savings import SavingsRequest, SavingsResponse
from app.models.source import SourcesResponse
from app.services.assessment import assess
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


@router.post("/assessment", response_model=AssessmentResponse)
def assessment(payload: AssessmentRequest, request: Request) -> AssessmentResponse:
    registry: SourceRegistry = request.app.state.source_registry
    return assess(payload, registry)


@router.post("/savings", response_model=SavingsResponse)
def savings(payload: SavingsRequest) -> SavingsResponse:
    return calculate_savings(payload)
