"""Run both test suites and write docs/TEST_REPORT.md from their real output."""

from dataclasses import dataclass
from datetime import datetime


@dataclass(frozen=True)
class SuiteResult:
    """Counts reported by one test suite."""

    passed: int
    failed: int
    skipped: int
    coverage: int | None = None


def parse_pytest(output: str) -> SuiteResult:
    raise NotImplementedError


def parse_vitest(output: str) -> SuiteResult:
    raise NotImplementedError


def render_report(
    backend: SuiteResult,
    frontend: SuiteResult,
    generated_at: datetime,
    commit: str,
    versions: str,
) -> str:
    raise NotImplementedError
