from fastapi import APIRouter, HTTPException, status

try:
    from backend.schemas import (
        GuardrailRequest,
        GuardrailResponse,
        RouterRequest,
        RouterResponse,
        AgentDirectRequest,
        AgentDirectResponse,
        ReviewerRequest,
        ReviewerResponse,
        ErrorResponse,
    )
    from backend.graph import guardrail_node, router_node
    from backend.agents import (
        technical_agent,
        billing_agent,
        general_agent,
        reviewer_agent,
    )
except ImportError:
    from schemas import (
        GuardrailRequest,
        GuardrailResponse,
        RouterRequest,
        RouterResponse,
        AgentDirectRequest,
        AgentDirectResponse,
        ReviewerRequest,
        ReviewerResponse,
        ErrorResponse,
    )
    from graph import guardrail_node, router_node
    from agents import (
        technical_agent,
        billing_agent,
        general_agent,
        reviewer_agent,
    )

router = APIRouter(prefix="/api", tags=["Guardrails & Specialist Agents"])


@router.post(
    "/guardrail/check",
    response_model=GuardrailResponse,
    summary="Check Safety Guardrails",
    description="Deterministically inspects the query for dangerous phrases or credential requests.",
)
async def check_guardrail(data: GuardrailRequest):
    state = {
        "question": data.question,
        "route": "",
        "draft": "",
        "final_answer": "",
        "blocked": False,
        "trace": [],
    }
    result = guardrail_node(state)
    return GuardrailResponse(
        blocked=result["blocked"],
        final_answer=result.get("final_answer"),
        trace=result.get("trace", []),
    )


@router.post(
    "/router/classify",
    response_model=RouterResponse,
    summary="Classify Query Route",
    description="Deterministically classifies a support question as technical, billing, or general.",
)
async def classify_route(data: RouterRequest):
    state = {
        "question": data.question,
        "route": "",
        "draft": "",
        "final_answer": "",
        "blocked": False,
        "trace": [],
    }
    result = router_node(state)
    return RouterResponse(
        route=result["route"],
        trace=result.get("trace", []),
    )


@router.post(
    "/agents/technical",
    response_model=AgentDirectResponse,
    summary="Query Technical Support Agent",
    description="Invokes the Technical Support Agent directly with the given question.",
    responses={500: {"model": ErrorResponse}},
)
async def query_technical_agent(data: AgentDirectRequest):
    try:
        answer = technical_agent(data.question)
        return AgentDirectResponse(agent="technical", answer=answer)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Technical agent failed: {str(e)}",
        )


@router.post(
    "/agents/billing",
    response_model=AgentDirectResponse,
    summary="Query Billing Support Agent",
    description="Invokes the Billing Support Agent directly with the given question.",
    responses={500: {"model": ErrorResponse}},
)
async def query_billing_agent(data: AgentDirectRequest):
    try:
        answer = billing_agent(data.question)
        return AgentDirectResponse(agent="billing", answer=answer)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Billing agent failed: {str(e)}",
        )


@router.post(
    "/agents/general",
    response_model=AgentDirectResponse,
    summary="Query General Support Agent",
    description="Invokes the General Customer Support Agent directly with the given question.",
    responses={500: {"model": ErrorResponse}},
)
async def query_general_agent(data: AgentDirectRequest):
    try:
        answer = general_agent(data.question)
        return AgentDirectResponse(agent="general", answer=answer)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"General agent failed: {str(e)}",
        )


@router.post(
    "/agents/reviewer",
    response_model=ReviewerResponse,
    summary="Query Quality Review Agent",
    description="Reviews and polishes a specialist agent's draft answer for clarity and safety.",
    responses={500: {"model": ErrorResponse}},
)
async def query_reviewer_agent(data: ReviewerRequest):
    try:
        final_answer = reviewer_agent(question=data.question, draft=data.draft)
        return ReviewerResponse(final_answer=final_answer)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Reviewer agent failed: {str(e)}",
        )

