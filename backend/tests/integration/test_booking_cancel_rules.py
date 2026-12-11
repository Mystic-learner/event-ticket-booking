from datetime import timedelta

import pytest
from sqlalchemy.orm import Session

from app.core import errors
from tests.support.bookings import add_user, booked_event, build_booking_service
from tests.support.clock import FixedClock


def test_cancelling_an_unknown_booking_is_refused(db_session: Session):
    user_id = add_user(db_session)

    with pytest.raises(errors.BookingNotFoundError):
        build_booking_service(db_session).cancel(user_id, 999)


def test_only_the_owner_can_cancel(db_session: Session):
    _, event, booking = booked_event(db_session)
    other_id = add_user(db_session, "other@example.com")

    with pytest.raises(errors.ForbiddenError):
        build_booking_service(db_session).cancel(other_id, booking.id)

    assert event.seats_available == 7


def test_cancellation_closes_when_the_event_starts(db_session: Session):
    user_id, event, booking = booked_event(db_session)
    clock = FixedClock()
    clock.advance(timedelta(days=1))

    with pytest.raises(errors.CancellationClosedError):
        build_booking_service(db_session, clock).cancel(user_id, booking.id)

    assert event.seats_available == 7


def test_a_booking_cannot_be_cancelled_twice(db_session: Session):
    user_id, event, booking = booked_event(db_session)
    service = build_booking_service(db_session)
    service.cancel(user_id, booking.id)

    with pytest.raises(errors.BookingAlreadyCancelledError):
        service.cancel(user_id, booking.id)

    assert event.seats_available == 10
