"""Search criteria for upcoming events and their translation to SQL."""

from dataclasses import dataclass
from datetime import datetime
from decimal import Decimal

from sqlalchemy import Select, func
from sqlalchemy.sql.elements import ColumnElement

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


def _contains(column: ColumnElement[str], text: str) -> ColumnElement[bool]:
    """Case-insensitive substring match."""
    escaped = text.lower().replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")
    return func.lower(column).like(f"%{escaped}%", escape="\\")


def apply_filters(statement: Select[tuple[Event]], filters: EventFilter) -> Select[tuple[Event]]:
    """Narrow an event query with the supplied criteria."""
    if filters.name is not None:
        statement = statement.where(_contains(Event.name, filters.name))
    if filters.venue is not None:
        statement = statement.where(_contains(Event.venue, filters.venue))
    if filters.category is not None:
        statement = statement.where(Event.category == filters.category)
    if filters.min_price is not None:
        statement = statement.where(Event.price >= filters.min_price)
    if filters.max_price is not None:
        statement = statement.where(Event.price <= filters.max_price)
    if filters.date_from is not None:
        statement = statement.where(Event.starts_at >= filters.date_from)
    if filters.date_to is not None:
        statement = statement.where(Event.starts_at <= filters.date_to)
    return statement
