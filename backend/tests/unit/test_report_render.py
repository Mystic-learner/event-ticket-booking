from datetime import UTC, datetime

from tests.support.report_script import load_report_script

report = load_report_script()


def test_report_has_a_summary_table_and_names_the_commit_it_describes():
    text = report.render_report(
        backend=report.SuiteResult(passed=175, failed=0, skipped=2, coverage=100),
        frontend=report.SuiteResult(passed=75, failed=0, skipped=0),
        generated_at=datetime(2026, 12, 11, 15, 30, tzinfo=UTC),
        commit="abc1234",
        versions="Python 3.12.2, Node v22.14.0",
    )

    start = text.index("<!-- summary:start -->")
    end = text.index("<!-- summary:end -->")
    assert start < text.index("| Backend (pytest) | 175 | 0 | 2 | 100% |") < end
    assert start < text.index("| Frontend (Vitest) | 75 | 0 | 0 | not measured |") < end
    assert "abc1234" in text
    assert "2026-12-11 15:30 UTC" in text
    assert "Python 3.12.2, Node v22.14.0" in text
