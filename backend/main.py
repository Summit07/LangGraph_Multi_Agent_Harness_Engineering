import sys
from pathlib import Path

# Setup search path
BACKEND_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = BACKEND_DIR.parent
for directory in (str(BACKEND_DIR), str(PROJECT_ROOT)):
    if directory not in sys.path:
        sys.path.insert(0, directory)

import uvicorn
from fastapi import FastAPI, Request
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import RedirectResponse

try:
    from backend.config import settings
    from backend.routers import health, chat, agents, observability
except ImportError:
    from config import settings
    from routers import health, chat, agents, observability

# OpenAPI Tag Metadata
tags_metadata = [
    {
        "name": "Chat",
        "description": "Core multi-agent chat harness orchestration pipeline (Guardrail → Router → Specialist → Reviewer).",
    },
    {
        "name": "Guardrails & Specialist Agents",
        "description": "Modular endpoints to inspect safety guardrails, test classification routing, and interact directly with specialist or reviewer agents.",
    },
    {
        "name": "Observability & LangSmith",
        "description": "LangSmith tracing status, execution run inspection, and user evaluation feedback.",
    },
    {
        "name": "Health",
        "description": "System health status and environment readiness.",
    },
    {
        "name": "Frontend",
        "description": "Web user interface endpoints.",
    },
]

# Initialize FastAPI application with Swagger / OpenAPI details
app = FastAPI(
    title="Multi-Agent Customer Support Harness API",
    description="""
### Production Multi-Agent Support System

This system implements an enterprise **Harness Engineering** pattern:
* 🛡️ **Safety Guardrail**: Deterministic protection against credential theft, PII, and unsafe prompts.
* 🧭 **Deterministic Router**: High-speed, cost-effective rule classification into *Technical*, *Billing*, or *General* domains.
* 🤖 **Specialist LLM Agents**: Domain-expert agents handling technical inquiries, billing policies, or general customer support.
* ✅ **Quality Reviewer Agent**: Evaluates, refines, and ensures accuracy and safety of answers before returning to the user.
    """,
    version="1.0.0",
    openapi_tags=tags_metadata,
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
)

# Enable CORS for external web clients and development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount Static Files
if settings.STATIC_DIR.exists():
    app.mount(
        "/static",
        StaticFiles(directory=settings.STATIC_DIR),
        name="static",
    )

@app.get("/", include_in_schema=False)
def root_redirect():
    """Redirect root path to interactive Swagger documentation."""
    return RedirectResponse(url="/docs")

# Include API Routers
app.include_router(health.router)
app.include_router(chat.router)
app.include_router(agents.router)
app.include_router(observability.router)


if __name__ == "__main__":
    current_file = Path(__file__).resolve()
    cwd = Path.cwd().resolve()
    app_module = "main:app" if cwd == current_file.parent else "backend.main:app"

    print(f"Starting server on {settings.HOST}:{settings.PORT} (module: {app_module})")
    uvicorn.run(
        app_module,
        host=settings.HOST,
        port=settings.PORT,
        reload=settings.RELOAD,
    )

