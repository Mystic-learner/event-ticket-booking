"""Run both test suites and write docs/TEST_REPORT.md from their real output."""

import re
from dataclasses import dataclass
from datetime import datetime


@dataclass(frozen=True)
class SuiteResult:
    """Counts reported by one test suite."""

    passed: int
    failed: int
    skipped: int
    coverage: int | None = None


ANSI_ESCAPE = re.compile(r"\x1b\[[0-9;]*[A-Za-z]")
PYTEST_TIMING = re.compile(r"\b(passed|failed|skipped|errors?)\b.* in \d+(\.\d+)?s")
PYTEST_COVERAGE = re.compile(r"^TOTAL\s+\d+\s+\d+(?:\s+\d+\s+\d+)?\s+(\d+)%", re.MULTILINE)


def _clean(text: str) -> str:
    """Remove terminal colour codes so the output can be matched as plain text."""
    return ANSI_ESCAPE.sub("", text)


def _count(line: str, status: str) -> int:
    """Return the number in front of a status word such as 'passed', or 0."""
    match = re.search(rf"(\d+) {status}", line)
    return int(match.group(1)) if match else 0


def parse_pytest(output: str) -> SuiteResult:
    """Read the counts and the total line coverage from `pytest --cov -q` output."""
    text = _clean(output)
    lines = reversed(text.splitlines())
    summary = next((line for line in lines if PYTEST_TIMING.search(line)), "")
    coverage = PYTEST_COVERAGE.search(text)
    return SuiteResult(
        passed=_count(summary, "passed"),
        failed=_count(summary, "failed") + _count(summary, "errors?"),
        skipped=_count(summary, "skipped"),
        coverage=int(coverage.group(1)) if coverage else None,
    )


def parse_vitest(output: str) -> SuiteResult:
    """Read the counts from the 'Tests' line of a Vitest run."""
    text = _clean(output)
    tests = next((line for line in text.splitlines() if line.strip().startswith("Tests ")), "")
    return SuiteResult(
        passed=_count(tests, "passed"),
        failed=_count(tests, "failed"),
        skipped=_count(tests, "skipped"),
    )


def render_report(
    backend: SuiteResult,
    frontend: SuiteResult,
    generated_at: datetime,
    commit: str,
    versions: str,
) -> str:
    raise NotImplementedError
