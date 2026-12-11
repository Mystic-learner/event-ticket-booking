"""Event management rules."""

from dataclasses import dataclass
from datetime import datetime
from decimal import Decimal

from app.core.clock import Clock
from app.models.event import Event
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


class EventService:
    """Business rules for events, free of any web framework."""

    def __init__(self, events: EventRepository, clock: Clock) -> None:
        self._events = events
        self._clock = clock

    def create(self, details: EventDetails, seats_available: int) -> Event:
        """Create an event with the given opening seat count."""
        raise NotImplementedError
