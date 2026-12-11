"""Booking rules."""

from dataclasses import dataclass

from app.core.clock import Clock
from app.core.errors import (
    BookingAlreadyCancelledError,
    BookingNotFoundError,
    CancellationClosedError,
    EventAlreadyStartedError,
    EventNotFoundError,
    ForbiddenError,
    NotEnoughSeatsError,
)
from app.models.booking import Booking, BookingStatus
from app.models.event import Event
from app.repositories.booking_repository import BookingRepository
from app.repositories.event_repository import EventRepository


@dataclass(frozen=True)
class MyBooking:
    """A booking together with its event and whether it can still be cancelled."""

    booking: Booking
    event: Event
    can_cancel: bool


class BookingService:
    """Business rules for bookings, free of any web framework."""

    def __init__(self, bookings: BookingRepository, events: EventRepository, clock: Clock) -> None:
        self._bookings = bookings
        self._events = events
        self._clock = clock

    def book(self, user_id: int, event_id: int, tickets: int) -> Booking:
        """Book tickets for a user and return the booking."""
        event = self._events.get_by_id(event_id)
        if event is None:
            raise EventNotFoundError()
        if event.starts_at <= self._clock.now():
            raise EventAlreadyStartedError()
        if not self._events.reserve_seats(event, tickets):
            raise NotEnoughSeatsError()
        booking = Booking(
            user_id=user_id,
            event_id=event.id,
            tickets=tickets,
            unit_price=event.price,
            total_price=event.price * tickets,
            booked_at=self._clock.now(),
            status=BookingStatus.CONFIRMED.value,
        )
        return self._bookings.add(booking)

    def cancel(self, user_id: int, booking_id: int) -> Booking:
        """Cancel a booking and give its seats back."""
        booking = self._bookings.get_by_id(booking_id)
        if booking is None:
            raise BookingNotFoundError()
        if booking.user_id != user_id:
            raise ForbiddenError("You can only cancel your own bookings")
        event = self._events.get_by_id(booking.event_id)
        if event.starts_at <= self._clock.now():
            raise CancellationClosedError()
        if not self._bookings.mark_cancelled(booking):
            raise BookingAlreadyCancelledError()
        self._events.release_seats(event, booking.tickets)
        return booking

    def list_mine(self, user_id: int) -> list[MyBooking]:
        """Return the user's bookings, newest first."""
        now = self._clock.now()
        return [
            MyBooking(
                booking,
                event,
                booking.status == BookingStatus.CONFIRMED.value and event.starts_at > now,
            )
            for booking, event in self._bookings.list_for_user(user_id)
        ]
