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


settings = Settings()

