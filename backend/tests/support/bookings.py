"""Builders for bookings used by the tests."""

from datetime import timedelta

from sqlalchemy.orm import Session

from app.models import Booking, Event, Role, User
from app.repositories.booking_repository import BookingRepository
from app.repositories.event_repository import EventRepository
from app.services.booking_service import BookingService
from tests.support.clock import DEFAULT_START, FixedClock
from tests.support.events import build_event


def add_user(session: Session, email: str = "buyer@example.com") -> int:
    """Insert a regular user and return its id."""
    user = User(name="Buyer", email=email, password_hash="not-a-real-hash", role=Role.USER.value)
    session.add(user)
    session.commit()
    return user.id


def build_booking_service(session: Session, clock: FixedClock | None = None) -> BookingService:
    """Build the booking service on a session."""
    return BookingService(
        BookingRepository(session), EventRepository(session), clock or FixedClock()
    )


def booked_event(session: Session) -> tuple[int, Event, Booking]:
    """A user holding 3 of the 10 seats of an event that starts tomorrow."""
    user_id = add_user(session)
    event = EventRepository(session).add(
        build_event(seats_available=10, starts_at=DEFAULT_START + timedelta(days=1))
    )
    booking = build_booking_service(session).book(user_id, event.id, 3)
    session.commit()
    return user_id, event, booking
