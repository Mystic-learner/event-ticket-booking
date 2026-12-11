import pytest
from sqlalchemy.orm import Session

from app.core import errors
from tests.support.bookings import add_user, build_booking_service


def test_cancelling_an_unknown_booking_is_refused(db_session: Session):
    user_id = add_user(db_session)

    with pytest.raises(errors.BookingNotFoundError):
        build_booking_service(db_session).cancel(user_id, 999)
