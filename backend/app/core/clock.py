"""Injectable time source so business rules never call the system clock directly."""

from datetime import UTC, datetime
from typing import Protocol


class Clock(Protocol):
    """Anything that can report the current time as a timezone-aware UTC datetime."""

    def now(self) -> datetime: ...


class SystemClock:
    """Production clock backed by the real system time."""

    def now(self) -> datetime:
        """Return the current time in UTC."""
        return datetime.now(UTC)
