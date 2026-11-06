from typing import TypedDict, Literal, Optional, List, Dict, Any
from langgraph.graph import StateGraph, START, END
from langsmith import traceable
from langchain_core.tracers.context import collect_runs

try:
    from backend.observability import build_run_config, get_trace_url
    from backend.agents import (
        technical_agent,
        billing_agent,
        general_agent,
        reviewer_agent,
    )
except ImportError:
    from observability import build_run_config, get_trace_url
    from agents import (
        technical_agent,
        billing_agent,
        general_agent,
        reviewer_agent,
    )


class SupportState(TypedDict):
    question: str
    route: str
    draft: str
    final_answer: str
    blocked: bool
    trace: list[str]


@traceable(name="safety_guardrail", run_type="prompt", tags=["guardrail", "safety"])
def guardrail_node(state: SupportState):
    """
    A simple deterministic safety layer.
    In a real system this could include moderation,
    PII detection, permissions and policy checks.
    """
    question = state["question"].lower()
    dangerous_phrases = [
        "give me your password",
        "steal password",
        "full credit card number",
        "How to change or reset password?".lower(),
    ]

    blocked = any(phrase in question for phrase in dangerous_phrases)

    trace = state.get("trace", []) + ["Guardrail checked the request"]

    if blocked:
        return {
            "blocked": True,
            "final_answer": (
                "I can't help with requests involving passwords, stolen credentials, "
                "or full payment-card information."
            ),
            "trace": trace,
        }

    return {
        "blocked": False,
        "trace": trace,
    }


def after_guardrail(state: SupportState) -> Literal["router", "end"]:
    if state["blocked"]:
        return "end"
    return "router"


@traceable(name="domain_router", run_type="chain", tags=["router", "classifier"])
def router_node(state: SupportState):
    """
    Deterministic routing for support domain classification.
    """
    question = state["question"].lower()

    technical_words = [
        "error", "bug", "login", "api", "install",
        "installation", "code", "server", "technical"
    ]
    billing_words = [
        "price", "pricing", "payment", "refund", "bill",
        "billing", "subscription", "plan", "charged"
    ]

    if any(word in question for word in technical_words):
        route = "technical"
    elif any(word in question for word in billing_words):
        route = "billing"
    else:
        route = "general"

    return {
        "route": route,
        "trace": state.get("trace", []) + [f"Router selected: {route}"],
    }


def choose_agent(state: SupportState) -> Literal[
    "technical_agent", "billing_agent", "general_agent"
]:
    if state["route"] == "technical":
        return "technical_agent"
    if state["route"] == "billing":
        return "billing_agent"
    return "general_agent"


def technical_node(state: SupportState):
    answer = technical_agent(state["question"])
    return {
        "draft": answer,
        "trace": state.get("trace", []) + ["Technical Agent created a draft"],
    }


def billing_node(state: SupportState):
    answer = billing_agent(state["question"])
    return {
        "draft": answer,
        "trace": state.get("trace", []) + ["Billing Agent created a draft"],
    }


def general_node(state: SupportState):
    answer = general_agent(state["question"])
    return {
        "draft": answer,
        "trace": state.get("trace", []) + ["General Agent created a draft"],
    }


def reviewer_node(state: SupportState):
    final_answer = reviewer_agent(
        question=state["question"],
        draft=state["draft"],
    )
    return {
        "final_answer": final_answer,
        "trace": state.get("trace", []) + ["Reviewer Agent checked the answer"],
    }


builder = StateGraph(SupportState)

builder.add_node("guardrail", guardrail_node)
builder.add_node("router", router_node)
builder.add_node("technical_agent", technical_node)
builder.add_node("billing_agent", billing_node)
builder.add_node("general_agent", general_node)
builder.add_node("reviewer", reviewer_node)

builder.add_edge(START, "guardrail")

builder.add_conditional_edges(
    "guardrail",
    after_guardrail,
    {
        "router": "router",
        "end": END,
    },
)

builder.add_conditional_edges(
    "router",
    choose_agent,
    {
        "technical_agent": "technical_agent",
        "billing_agent": "billing_agent",
        "general_agent": "general_agent",
    },
)

builder.add_edge("technical_agent", "reviewer")
builder.add_edge("billing_agent", "reviewer")
builder.add_edge("general_agent", "reviewer")
builder.add_edge("reviewer", END)

support_graph = builder.compile()


def run_support_system(
    question: str,
    session_id: Optional[str] = None,
    tags: Optional[List[str]] = None,
    metadata: Optional[Dict[str, Any]] = None,
):
    initial_state: SupportState = {
        "question": question,
        "route": "",
        "draft": "",
        "final_answer": "",
        "blocked": False,
        "trace": [],
    }

    config = build_run_config(
        run_name="Multi-Agent Support Pipeline",
        tags=tags,
        metadata=metadata,
        session_id=session_id,
    )

    with collect_runs() as cb:
        result = support_graph.invoke(initial_state, config=config)
        run_id = str(cb.traced_runs[0].id) if cb.traced_runs else None

    trace_url = get_trace_url(run_id) if run_id else None

    return {
        "route": "blocked" if result.get("blocked") else (result.get("route") or "general"),
        "answer": result.get("final_answer", ""),
        "trace": result.get("trace", []),
        "run_id": run_id,
        "trace_url": trace_url,
    }
