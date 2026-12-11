from sqlalchemy.orm import Session

from app.repositories.booking_repository import BookingRepository
from tests.support.bookings import add_user, booked_event, build_booking_service


def test_lists_only_the_users_bookings_newest_first(db_session: Session):
    user_id, event, first = booked_event(db_session)
    service = build_booking_service(db_session)
    second = service.book(user_id, event.id, 1)
    service.book(add_user(db_session, "other@example.com"), event.id, 1)
    db_session.commit()

    rows = BookingRepository(db_session).list_for_user(user_id)

    assert [(booking.id, found.id) for booking, found in rows] == [
        (second.id, event.id),
        (first.id, event.id),
    ]
