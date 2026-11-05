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


class ErrorResponse(BaseModel):
    detail: str = Field(
        ...,
        description="Error description or failure cause",
        json_schema_extra={"example": "GROQ_API_KEY is not configured."},
    )

