"""Loads scripts/generate_test_report.py, which lives outside the backend package."""

import importlib.util
import sys
from pathlib import Path
from types import ModuleType

SCRIPT = Path(__file__).resolve().parents[3] / "scripts" / "generate_test_report.py"


def load_report_script() -> ModuleType:
    """Import the report generator by file path so its parsers can be tested."""
    spec = importlib.util.spec_from_file_location("generate_test_report", SCRIPT)
    module = importlib.util.module_from_spec(spec)
    sys.modules[spec.name] = module
    spec.loader.exec_module(module)
    return module
