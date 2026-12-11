"""Booking rules."""

from app.core.clock import Clock
from app.models.booking import Booking
from app.repositories.booking_repository import BookingRepository
from app.repositories.event_repository import EventRepository


class BookingService:
    """Business rules for bookings, free of any web framework."""

    def __init__(self, bookings: BookingRepository, events: EventRepository, clock: Clock) -> None:
        self._bookings = bookings
        self._events = events
        self._clock = clock

    def book(self, user_id: int, event_id: int, tickets: int) -> Booking:
        """Book tickets for a user and return the booking."""
        raise NotImplementedError
