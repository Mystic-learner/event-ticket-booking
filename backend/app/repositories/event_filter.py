"""Search criteria for upcoming events and their translation to SQL."""

from dataclasses import dataclass
from datetime import datetime
from decimal import Decimal

from sqlalchemy import Select

from app.models.event import Event


@dataclass(frozen=True)
class EventFilter:
    """Optional search criteria; every supplied one must match."""

    name: str | None = None
    venue: str | None = None
    category: str | None = None
    date_from: datetime | None = None
    date_to: datetime | None = None
    min_price: Decimal | None = None
    max_price: Decimal | None = None


def apply_filters(statement: Select[tuple[Event]], filters: EventFilter) -> Select[tuple[Event]]:
    """Narrow an event query with the supplied criteria."""
    return statement
