import os
import sys
from pathlib import Path
from dotenv import load_dotenv

# Path resolution
BACKEND_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = BACKEND_DIR.parent

# Ensure both paths are in sys.path
for directory in (str(BACKEND_DIR), str(PROJECT_ROOT)):
    if directory not in sys.path:
        sys.path.insert(0, directory)

# Load environment variables (.env in backend or project root)
if (BACKEND_DIR / ".env").exists():
    load_dotenv(BACKEND_DIR / ".env")
elif (PROJECT_ROOT / ".env").exists():
    load_dotenv(PROJECT_ROOT / ".env")
else:
    load_dotenv()


class Settings:
    GROQ_API_KEY: str = os.getenv("GROQ_API_KEY", "")
    MODEL_NAME: str = os.getenv("MODEL_NAME", "openai/gpt-oss-20b")
    HOST: str = os.getenv("HOST", "0.0.0.0")
    PORT: int = int(os.getenv("PORT", "8080"))
    RELOAD: bool = os.getenv("RELOAD", "True").lower() in ("true", "1", "yes")

    BACKEND_DIR: Path = BACKEND_DIR
    PROJECT_ROOT: Path = PROJECT_ROOT

    # Determine templates and static directory paths
    TEMPLATES_DIR: Path = (
        BACKEND_DIR / "templates"
        if (BACKEND_DIR / "templates").exists()
        else PROJECT_ROOT / "templates"
    )

    STATIC_DIR: Path = (
        BACKEND_DIR / "static"
        if (BACKEND_DIR / "static").exists()
        else PROJECT_ROOT / "static"
    )

    # LangSmith Observability Configuration
    LANGSMITH_API_KEY: str = os.getenv("LANGSMITH_API_KEY") or os.getenv("LANGCHAIN_API_KEY", "")
    LANGSMITH_PROJECT: str = (
        os.getenv("LANGSMITH_PROJECT")
        or os.getenv("LANGCHAIN_PROJECT")
        or "langgraph-multi-agent-harness"
    )
    LANGSMITH_ENDPOINT: str = os.getenv(
        "LANGSMITH_ENDPOINT", "https://api.smith.langchain.com"
    )
    LANGSMITH_ENVIRONMENT: str = os.getenv("LANGSMITH_ENVIRONMENT", "production")
    LANGSMITH_TRACING: bool = os.getenv("LANGSMITH_TRACING", "").lower() in (
        "true",
        "1",
        "yes",
    ) or os.getenv("LANGCHAIN_TRACING_V2", "").lower() in ("true", "1", "yes")

    @property
    def is_langsmith_active(self) -> bool:
        """Tracing is active only if API key is provided and tracing is enabled."""
        return bool(self.LANGSMITH_API_KEY and self.LANGSMITH_TRACING)

    def sync_langsmith_env(self):
        """Synchronize settings with os.environ for LangChain / LangGraph tracing hooks."""
        if self.is_langsmith_active:
            os.environ["LANGSMITH_TRACING"] = "true"
            os.environ["LANGCHAIN_TRACING_V2"] = "true"
            os.environ["LANGSMITH_API_KEY"] = self.LANGSMITH_API_KEY
            os.environ["LANGCHAIN_API_KEY"] = self.LANGSMITH_API_KEY
            os.environ["LANGSMITH_PROJECT"] = self.LANGSMITH_PROJECT
            os.environ["LANGCHAIN_PROJECT"] = self.LANGSMITH_PROJECT
            os.environ["LANGSMITH_ENDPOINT"] = self.LANGSMITH_ENDPOINT
            if self.LANGSMITH_ENVIRONMENT:
                os.environ["LANGSMITH_ENVIRONMENT"] = self.LANGSMITH_ENVIRONMENT
        else:
            # If not active or no key, disable tracing to prevent hanging requests or missing key warnings
            os.environ["LANGSMITH_TRACING"] = "false"
            os.environ["LANGCHAIN_TRACING_V2"] = "false"


settings = Settings()
settings.sync_langsmith_env()

