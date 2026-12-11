"""Event management rules."""

from dataclasses import dataclass, replace
from datetime import datetime
from decimal import Decimal

from app.core.clock import Clock
from app.core.errors import EventNotFoundError, InvalidSearchError, SeatLimitExceededError
from app.models.event import Event
from app.repositories.event_filter import EventFilter
from app.repositories.event_repository import EventRepository


@dataclass(frozen=True)
class EventDetails:
    """The editable details of an event (everything except the seat count)."""

    code: str
    name: str
    venue: str
    category: str
    starts_at: datetime
    price: Decimal


def _normalise(details: EventDetails) -> dict[str, object]:
    """Return the event column values in their canonical stored form."""
    return {
        "code": details.code.strip().upper(),
        "name": details.name.strip(),
        "venue": details.venue.strip(),
        "category": details.category.strip().lower(),
        "starts_at": details.starts_at,
        "price": details.price,
    }


def _clean_text(value: str | None) -> str | None:
    """Trim the text and treat a blank value as not supplied."""
    stripped = (value or "").strip()
    return stripped or None


def _clean(filters: EventFilter) -> EventFilter:
    """Return the filters in canonical form: trimmed text, lowercase category."""
    category = _clean_text(filters.category)
    return replace(
        filters,
        name=_clean_text(filters.name),
        venue=_clean_text(filters.venue),
        category=category.lower() if category else None,
    )


def _check_ranges(filters: EventFilter) -> None:
    """Reject ranges whose lower bound is above the upper bound."""
    if (
        filters.date_from is not None
        and filters.date_to is not None
        and filters.date_from > filters.date_to
    ):
        raise InvalidSearchError("date_from must not be after date_to")
    if (
        filters.min_price is not None
        and filters.max_price is not None
        and filters.min_price > filters.max_price
    ):
        raise InvalidSearchError("min_price must not be greater than max_price")


class EventService:
    """Business rules for events, free of any web framework."""

    def __init__(self, events: EventRepository, clock: Clock) -> None:
        self._events = events
        self._clock = clock

    def create(self, details: EventDetails, seats_available: int) -> Event:
        """Create an event with the given opening seat count."""
        return self._events.add(Event(**_normalise(details), seats_available=seats_available))

    def list_upcoming(self) -> list[Event]:
        """Return the events that have not started yet, soonest first."""
        return self._events.list_upcoming(self._clock.now())

    def update(self, event_id: int, details: EventDetails) -> Event:
        """Replace the details of an event; the seat count is never touched here."""
        event = self._get(event_id)
        for field, value in _normalise(details).items():
            setattr(event, field, value)
        return self._events.save(event)

    def _get(self, event_id: int) -> Event:
        """Return the event or raise EventNotFoundError."""
        event = self._events.get_by_id(event_id)
        if event is None:
            raise EventNotFoundError()
        return event

    def delete(self, event_id: int) -> None:
        """Delete an event."""
        self._events.delete(self._get(event_id))

    def search(self, filters: EventFilter) -> list[Event]:
        """Return upcoming events matching the filters, soonest first."""
        cleaned = _clean(filters)
        _check_ranges(cleaned)
        return self._events.search(self._clock.now(), cleaned)

    def add_seats(self, event_id: int, seats: int) -> Event:
        """Add seats to an event and return it with the new seat count."""
        event = self._get(event_id)
        if not self._events.add_seats(event, seats):
            raise SeatLimitExceededError()
        return event
