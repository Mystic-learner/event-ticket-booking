"""Controllable clock for deterministic time-dependent tests."""

from datetime import UTC, datetime, timedelta

DEFAULT_START = datetime(2026, 1, 1, 12, 0, tzinfo=UTC)


class FixedClock:
    """Clock that only moves when a test advances it."""

    def __init__(self, start: datetime = DEFAULT_START) -> None:
        self._now = start

    def now(self) -> datetime:
        """Return the frozen current time."""
        return self._now

    def advance(self, delta: timedelta) -> None:
        """Move the clock forward by the given amount."""
        self._now += delta
