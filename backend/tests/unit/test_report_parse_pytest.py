from tests.support.report_script import load_report_script

report = load_report_script()

PYTEST_OUTPUT = """\
tests/unit/test_clock.py .                                           [100%]

----------- coverage: platform win32, python 3.12.2-final-0 -----------
Name                 Stmts   Miss  Cover
----------------------------------------
app/main.py             33      0   100%
----------------------------------------
TOTAL                  813      0   100%
1 failed, 174 passed, 1 skipped, 2 warnings in 33.98s
"""


def test_pytest_output_gives_counts_and_total_line_coverage():
    result = report.parse_pytest(PYTEST_OUTPUT)

    assert (result.passed, result.failed, result.skipped, result.coverage) == (174, 1, 1, 100)
