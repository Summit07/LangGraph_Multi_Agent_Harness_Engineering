import os
import logging
from typing import Optional, Dict, Any, List
from langsmith import Client, traceable
from langchain_core.tracers.context import collect_runs

try:
    from backend.config import settings
except ImportError:
    from config import settings

logger = logging.getLogger("observability")

_client: Optional[Client] = None


def get_langsmith_client() -> Optional[Client]:
    """Returns a singleton LangSmith Client instance if configured."""
    global _client
    if not settings.LANGSMITH_API_KEY:
        return None
    if _client is None:
        try:
            _client = Client(
                api_key=settings.LANGSMITH_API_KEY,
                api_url=settings.LANGSMITH_ENDPOINT,
                timeout_ms=5000,
            )
        except Exception as e:
            logger.warning(f"Could not initialize LangSmith client: {e}")
            return None
    return _client


def get_trace_url(run_id: str) -> Optional[str]:
    """
    Constructs or resolves the direct LangSmith UI trace URL for a run.
    Falls back gracefully if the client or remote resolution is unavailable.
    """
    if not run_id:
        return None

    client = get_langsmith_client()
    if client is not None:
        try:
            if hasattr(client, "runs") and hasattr(client.runs, "get_url"):
                return client.runs.get_url(run=run_id, project_name=settings.LANGSMITH_PROJECT)
            return client.get_run_url(run=run_id, project_name=settings.LANGSMITH_PROJECT)
        except Exception:
            pass

    # Direct Web URL link format
    project = settings.LANGSMITH_PROJECT
    return f"https://smith.langchain.com/projects?project={project}&runId={run_id}"


def submit_feedback(
    run_id: str,
    score: float,
    key: str = "user_feedback",
    comment: Optional[str] = None,
) -> Dict[str, Any]:
    """
    Submits user or automated evaluation feedback to LangSmith for a specific run.
    """
    client = get_langsmith_client()
    if not client:
        return {
            "success": False,
            "error": "LangSmith is not configured (missing LANGSMITH_API_KEY).",
            "run_id": run_id,
        }
    try:
        feedback = client.create_feedback(
            run_id=run_id,
            key=key,
            score=score,
            comment=comment,
        )
        return {
            "success": True,
            "feedback_id": str(getattr(feedback, "id", "")),
            "run_id": run_id,
            "key": key,
            "score": score,
        }
    except Exception as e:
        logger.error(f"Failed to submit feedback to LangSmith: {e}")
        return {
            "success": False,
            "error": str(e),
            "run_id": run_id,
        }


def build_run_config(
    run_name: str = "Multi-Agent Support Pipeline",
    tags: Optional[List[str]] = None,
    metadata: Optional[Dict[str, Any]] = None,
    session_id: Optional[str] = None,
) -> Dict[str, Any]:
    """
    Builds a RunnableConfig dictionary for LangGraph and LangChain invocations
    with rich metadata, tags, and run naming for LangSmith observability.
    """
    merged_tags = ["multi-agent-harness", "production"]
    if tags:
        merged_tags.extend(tags)

    merged_metadata: Dict[str, Any] = {
        "project": settings.LANGSMITH_PROJECT,
        "model": settings.MODEL_NAME,
        "harness_pattern": "Guardrail -> Router -> Specialist -> Reviewer",
    }
    if session_id:
        merged_metadata["session_id"] = session_id
        merged_metadata["thread_id"] = session_id
    if metadata:
        merged_metadata.update(metadata)

    config: Dict[str, Any] = {
        "run_name": run_name,
        "tags": list(set(merged_tags)),
        "metadata": merged_metadata,
    }
    if session_id:
        config["configurable"] = {"thread_id": session_id}

    return config


def get_observability_status() -> Dict[str, Any]:
    """Returns the current LangSmith observability configuration and status."""
    return {
        "configured": bool(settings.LANGSMITH_API_KEY),
        "tracing_enabled": settings.is_langsmith_active,
        "project": settings.LANGSMITH_PROJECT,
        "endpoint": settings.LANGSMITH_ENDPOINT,
        "environment": settings.LANGSMITH_ENVIRONMENT,
    }

