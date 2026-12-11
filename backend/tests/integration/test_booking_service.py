from datetime import timedelta
from decimal import Decimal

import pytest
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.errors import EventAlreadyStartedError, EventNotFoundError, NotEnoughSeatsError
from app.models import Booking, BookingStatus, Event
from app.repositories.booking_repository import BookingRepository
from app.repositories.event_repository import EventRepository
from app.services.booking_service import BookingService
from tests.support.bookings import add_user
from tests.support.clock import DEFAULT_START, FixedClock
from tests.support.events import build_event

TOMORROW = DEFAULT_START + timedelta(days=1)


def build_service(session: Session) -> BookingService:
    return BookingService(BookingRepository(session), EventRepository(session), FixedClock())


def add_event(session: Session, **overrides: object) -> Event:
    fields = {"starts_at": TOMORROW, **overrides}
    event = EventRepository(session).add(build_event(**fields))
    session.commit()
    return event


def test_booking_takes_seats_and_records_the_price_at_booking_time(db_session: Session):
    user_id = add_user(db_session)
    event = add_event(db_session, seats_available=10, price=Decimal("49.99"))

    booking = build_service(db_session).book(user_id, event.id, 3)

    assert event.seats_available == 7
    assert (booking.user_id, booking.event_id, booking.tickets) == (user_id, event.id, 3)
    assert booking.unit_price == Decimal("49.99")
    assert booking.total_price == Decimal("149.97")
    assert booking.booked_at == DEFAULT_START
    assert booking.status == BookingStatus.CONFIRMED


def test_booking_an_unknown_event_is_refused(db_session: Session):
    user_id = add_user(db_session)

    with pytest.raises(EventNotFoundError):
        build_service(db_session).book(user_id, 999, 1)


@pytest.mark.parametrize("started_ago", [timedelta(0), timedelta(days=1)])
def test_booking_a_started_event_is_refused(db_session: Session, started_ago: timedelta):
    user_id = add_user(db_session)
    event = add_event(db_session, starts_at=DEFAULT_START - started_ago, seats_available=10)

    with pytest.raises(EventAlreadyStartedError):
        build_service(db_session).book(user_id, event.id, 1)

    assert event.seats_available == 10


def test_booking_more_tickets_than_remain_changes_nothing(db_session: Session):
    user_id = add_user(db_session)
    event = add_event(db_session, seats_available=2)

    with pytest.raises(NotEnoughSeatsError):
        build_service(db_session).book(user_id, event.id, 3)

    assert event.seats_available == 2
    assert db_session.scalar(select(func.count()).select_from(Booking)) == 0
