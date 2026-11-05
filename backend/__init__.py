"""
Backend package initialization.
Configures python search paths to ensure all modules can be imported
consistently whether executed from the project root or backend folder.
"""
import sys
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = BACKEND_DIR.parent

for directory in (str(BACKEND_DIR), str(PROJECT_ROOT)):
    if directory not in sys.path:
        sys.path.insert(0, directory)

