from datetime import UTC, datetime, timedelta

from app.core.clock import SystemClock


def test_system_clock_returns_timezone_aware_utc_time():
    before = datetime.now(UTC)
    now = SystemClock().now()
    after = datetime.now(UTC)

    assert now.utcoffset() == timedelta(0)
    assert before <= now <= after
