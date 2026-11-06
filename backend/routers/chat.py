from fastapi import APIRouter, HTTPException, status

try:
    from backend.schemas import ChatRequest, ChatResponse, ErrorResponse
    from backend.graph import run_support_system
except ImportError:
    from schemas import ChatRequest, ChatResponse, ErrorResponse
    from graph import run_support_system

router = APIRouter(prefix="/api", tags=["Chat"])


@router.post(
    "/chat",
    response_model=ChatResponse,
    status_code=status.HTTP_200_OK,
    summary="Multi-Agent Support Chat Orchestration",
    description=(
        "Processes a customer question through the LangGraph multi-agent harness:\n"
        "1. **Safety Guardrail**: Detects credentials and forbidden queries.\n"
        "2. **Deterministic Router**: Classifies the query as technical, billing, or general.\n"
        "3. **Specialist Agent**: Generates a domain-specific draft answer.\n"
        "4. **Quality Reviewer**: Vets and improves the answer for clarity, accuracy, and safety."
    ),
    responses={
        200: {
            "description": "Successfully processed through multi-agent harness",
            "model": ChatResponse,
        },
        400: {
            "description": "Invalid input query",
            "model": ErrorResponse,
        },
        500: {
            "description": "Internal server or LLM provider error",
            "model": ErrorResponse,
        },
    },
)
async def chat(data: ChatRequest):
    if not data.message or not data.message.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="The 'message' parameter cannot be empty.",
        )

    try:
        result = run_support_system(
            question=data.message.strip(),
            session_id=data.session_id,
        )
        return ChatResponse(
            route=result.get("route", "general"),
            answer=result.get("answer", ""),
            trace=result.get("trace", []),
            run_id=result.get("run_id"),
            trace_url=result.get("trace_url"),
        )
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e),
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error executing agent harness: {str(e)}",
        )

