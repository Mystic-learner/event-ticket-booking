from sqlalchemy.orm import Session

from app.models import BookingStatus
from app.repositories.booking_repository import BookingRepository
from tests.support.bookings import booked_event


def test_a_booking_can_be_marked_cancelled_only_once(db_session: Session):
    _, _, booking = booked_event(db_session)
    repository = BookingRepository(db_session)

    assert repository.mark_cancelled(booking) is True
    assert booking.status == BookingStatus.CANCELLED
    assert repository.mark_cancelled(booking) is False
