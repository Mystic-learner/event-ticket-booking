from sqlalchemy.orm import Session

from app.models import BookingStatus
from tests.support.bookings import booked_event, build_booking_service


def test_cancelling_returns_the_seats(db_session: Session):
    user_id, event, booking = booked_event(db_session)

    cancelled = build_booking_service(db_session).cancel(user_id, booking.id)

    assert cancelled.status == BookingStatus.CANCELLED
    assert event.seats_available == 10
