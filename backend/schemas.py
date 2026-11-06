from typing import Optional, List
from pydantic import BaseModel, Field


class ChatRequest(BaseModel):
    message: str = Field(
        ...,
        min_length=1,
        description="Customer question or support query to process through the multi-agent harness",
        json_schema_extra={
            "example": "I am getting an API login error. How can I fix it?"
        },
    )
    session_id: Optional[str] = Field(
        default=None,
        description="Optional session or user identifier for LangSmith trace tracking and thread clustering",
        json_schema_extra={"example": "user-sess-4892"},
    )


class ChatResponse(BaseModel):
    route: str = Field(
        ...,
        description="Selected routing category: 'technical', 'billing', 'general', or 'blocked'",
        json_schema_extra={"example": "technical"},
    )
    answer: str = Field(
        ...,
        description="Final reviewed answer from the support multi-agent system",
        json_schema_extra={
            "example": "To resolve the API login error, check your credentials and make sure your API key is correctly set in your environment."
        },
    )
    trace: List[str] = Field(
        default_factory=list,
        description="Execution trace log recording each node evaluated in the harness",
        json_schema_extra={
            "example": [
                "Guardrail checked the request",
                "Router selected: technical",
                "Technical Agent created a draft",
                "Reviewer Agent checked the answer",
            ]
        },
    )
    run_id: Optional[str] = Field(
        default=None,
        description="LangSmith unique Run ID for tracing and evaluation",
        json_schema_extra={"example": "01a1af12-7af1-7030-a300-4c11735cab55"},
    )
    trace_url: Optional[str] = Field(
        default=None,
        description="Direct LangSmith link to inspect full multi-agent latency, prompts, tokens, and DAG execution",
        json_schema_extra={
            "example": "https://smith.langchain.com/projects?project=langgraph-multi-agent-harness&runId=01a1af12-7af1-7030-a300-4c11735cab55"
        },
    )


class GuardrailRequest(BaseModel):
    question: str = Field(
        ...,
        min_length=1,
        description="Question to check against deterministic safety guardrails",
        json_schema_extra={"example": "How do I reset my account?"},
    )


class GuardrailResponse(BaseModel):
    blocked: bool = Field(
        ...,
        description="Whether the request was flagged and blocked by guardrail rules",
        json_schema_extra={"example": False},
    )
    final_answer: Optional[str] = Field(
        default=None,
        description="Guardrail canned refusal message if blocked",
        json_schema_extra={"example": None},
    )
    trace: List[str] = Field(
        default_factory=list,
        description="Guardrail execution trace step",
        json_schema_extra={"example": ["Guardrail checked the request"]},
    )


class RouterRequest(BaseModel):
    question: str = Field(
        ...,
        min_length=1,
        description="Question to classify into a support domain",
        json_schema_extra={"example": "How much does the Starter plan cost?"},
    )


class RouterResponse(BaseModel):
    route: str = Field(
        ...,
        description="Identified routing category: 'technical', 'billing', or 'general'",
        json_schema_extra={"example": "billing"},
    )
    trace: List[str] = Field(
        default_factory=list,
        description="Router execution trace step",
        json_schema_extra={"example": ["Router selected: billing"]},
    )


class AgentDirectRequest(BaseModel):
    question: str = Field(
        ...,
        min_length=1,
        description="Question to send directly to a specialist agent",
        json_schema_extra={
            "example": "Can I get a refund for my subscription?"
        },
    )


class AgentDirectResponse(BaseModel):
    agent: str = Field(
        ...,
        description="Name of the specialist agent responding",
        json_schema_extra={"example": "billing"},
    )
    answer: str = Field(
        ...,
        description="Specialist agent draft answer",
        json_schema_extra={
            "example": "Refund requests must be reviewed by the billing team. Our Starter plan is $10/month and Pro plan is $25/month."
        },
    )


class ReviewerRequest(BaseModel):
    question: str = Field(
        ...,
        min_length=1,
        description="Original customer question",
        json_schema_extra={"example": "How much is the Pro plan?"},
    )
    draft: str = Field(
        ...,
        min_length=1,
        description="Draft response produced by a specialist agent to be audited and improved",
        json_schema_extra={"example": "The Pro plan is $25/month."},
    )


class ReviewerResponse(BaseModel):
    final_answer: str = Field(
        ...,
        description="Audited and polished final response",
        json_schema_extra={
            "example": "The Pro plan is $25 per month. Let us know if you need assistance subscribing!"
        },
    )


class HealthResponse(BaseModel):
    status: str = Field(default="healthy", description="System health status", json_schema_extra={"example": "healthy"})
    version: str = Field(default="1.0.0", description="API version", json_schema_extra={"example": "1.0.0"})
    groq_api_key_configured: bool = Field(
        ...,
        description="Indicates whether the GROQ_API_KEY environment variable is configured",
        json_schema_extra={"example": True},
    )
    model: str = Field(
        ...,
        description="Configured LLM model identifier",
        json_schema_extra={"example": "openai/gpt-oss-20b"},
    )
    langsmith_configured: bool = Field(
        default=False,
        description="Indicates whether the LANGSMITH_API_KEY environment variable is configured",
        json_schema_extra={"example": True},
    )
    langsmith_tracing: bool = Field(
        default=False,
        description="Indicates whether LangSmith tracing is currently enabled and active",
        json_schema_extra={"example": True},
    )
    langsmith_project: str = Field(
        default="langgraph-multi-agent-harness",
        description="Active LangSmith project destination name",
        json_schema_extra={"example": "langgraph-multi-agent-harness"},
    )


class FeedbackRequest(BaseModel):
    run_id: str = Field(
        ...,
        min_length=1,
        description="LangSmith Run ID to attach evaluation feedback to",
        json_schema_extra={"example": "01a1af12-7af1-7030-a300-4c11735cab55"},
    )
    score: float = Field(
        ...,
        ge=0.0,
        le=1.0,
        description="Feedback score between 0.0 (negative) and 1.0 (positive)",
        json_schema_extra={"example": 1.0},
    )
    key: str = Field(
        default="user_feedback",
        description="Feedback metric key name (e.g., 'user_feedback', 'helpfulness', 'clarity')",
        json_schema_extra={"example": "user_feedback"},
    )
    comment: Optional[str] = Field(
        default=None,
        description="Optional textual feedback or rationale",
        json_schema_extra={"example": "The answer was concise and solved my bug."},
    )


class FeedbackResponse(BaseModel):
    success: bool = Field(
        ...,
        description="Whether feedback was successfully recorded in LangSmith",
        json_schema_extra={"example": True},
    )
    run_id: str = Field(
        ...,
        description="Associated LangSmith Run ID",
        json_schema_extra={"example": "01a1af12-7af1-7030-a300-4c11735cab55"},
    )
    feedback_id: Optional[str] = Field(
        default=None,
        description="LangSmith created feedback identifier",
        json_schema_extra={"example": "fb-8812"},
    )
    key: str = Field(
        default="user_feedback",
        description="Metric key name",
        json_schema_extra={"example": "user_feedback"},
    )
    score: float = Field(
        ...,
        description="Metric score recorded",
        json_schema_extra={"example": 1.0},
    )
    error: Optional[str] = Field(
        default=None,
        description="Error detail if feedback recording was not successful",
        json_schema_extra={"example": None},
    )


class ObservabilityStatusResponse(BaseModel):
    configured: bool = Field(
        ...,
        description="Whether LangSmith API key is present",
        json_schema_extra={"example": True},
    )
    tracing_enabled: bool = Field(
        ...,
        description="Whether LangSmith tracing is actively enabled",
        json_schema_extra={"example": True},
    )
    project: str = Field(
        ...,
        description="Target LangSmith project name",
        json_schema_extra={"example": "langgraph-multi-agent-harness"},
    )
    endpoint: str = Field(
        ...,
        description="LangSmith API endpoint URL",
        json_schema_extra={"example": "https://api.smith.langchain.com"},
    )
    environment: str = Field(
        ...,
        description="Deployment environment tag",
        json_schema_extra={"example": "production"},
    )


class ErrorResponse(BaseModel):
    detail: str = Field(
        ...,
        description="Error description or failure cause",
        json_schema_extra={"example": "GROQ_API_KEY is not configured."},
    )

