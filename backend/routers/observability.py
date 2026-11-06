from fastapi import APIRouter, HTTPException, status

try:
    from backend.schemas import (
        FeedbackRequest,
        FeedbackResponse,
        ObservabilityStatusResponse,
        ErrorResponse,
    )
    from backend.observability import submit_feedback, get_observability_status
except ImportError:
    from schemas import (
        FeedbackRequest,
        FeedbackResponse,
        ObservabilityStatusResponse,
        ErrorResponse,
    )
    from observability import submit_feedback, get_observability_status

router = APIRouter(prefix="/api", tags=["Observability & LangSmith"])


@router.get(
    "/observability/status",
    response_model=ObservabilityStatusResponse,
    summary="LangSmith Observability Status",
    description="Returns the status of LangSmith integration, active project, and tracing state.",
)
async def observability_status():
    status_info = get_observability_status()
    return ObservabilityStatusResponse(**status_info)


@router.post(
    "/feedback",
    response_model=FeedbackResponse,
    status_code=status.HTTP_200_OK,
    summary="Record LangSmith Run Feedback",
    description="Submits evaluation scores or user feedback (thumbs up/down, quality notes) directly to a LangSmith run.",
    responses={
        400: {"model": ErrorResponse, "description": "Invalid input parameters"},
        500: {"model": ErrorResponse, "description": "Failed to submit feedback"},
    },
)
async def record_feedback(data: FeedbackRequest):
    if not data.run_id or not data.run_id.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="The 'run_id' parameter cannot be empty.",
        )

    res = submit_feedback(
        run_id=data.run_id.strip(),
        score=data.score,
        key=data.key,
        comment=data.comment,
    )

    if not res.get("success"):
        # We still return a structured 200/400 or response so the UI knows
        return FeedbackResponse(
            success=False,
            run_id=data.run_id,
            key=data.key,
            score=data.score,
            error=res.get("error", "Failed to submit feedback"),
        )

    return FeedbackResponse(
        success=True,
        run_id=data.run_id,
        feedback_id=res.get("feedback_id"),
        key=data.key,
        score=data.score,
    )

