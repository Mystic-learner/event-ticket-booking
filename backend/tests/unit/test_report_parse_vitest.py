from tests.support.report_script import load_report_script

report = load_report_script()

VITEST_OUTPUT = """\
 Test Files  16 passed (16)
      Tests  1 failed | 74 passed (75)
   Duration  16.49s
"""


def test_vitest_output_gives_the_test_counts():
    result = report.parse_vitest(VITEST_OUTPUT)

    assert (result.passed, result.failed, result.skipped, result.coverage) == (74, 1, 0, None)
