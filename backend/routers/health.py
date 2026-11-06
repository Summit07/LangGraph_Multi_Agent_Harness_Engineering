import os
from fastapi import APIRouter

try:
    from backend.schemas import HealthResponse
    from backend.config import settings
except ImportError:
    from schemas import HealthResponse
    from config import settings

router = APIRouter(prefix="/api", tags=["Health"])


@router.get(
    "/health",
    response_model=HealthResponse,
    summary="Service Health Check",
    description="Returns the status of the API, active model, and checks if GROQ_API_KEY and LangSmith are configured.",
)
async def health_check():
    api_key = settings.GROQ_API_KEY or os.getenv("GROQ_API_KEY")
    return HealthResponse(
        status="healthy",
        version="1.0.0",
        groq_api_key_configured=bool(api_key),
        model=settings.MODEL_NAME,
        langsmith_configured=bool(settings.LANGSMITH_API_KEY),
        langsmith_tracing=settings.is_langsmith_active,
        langsmith_project=settings.LANGSMITH_PROJECT,
    )

