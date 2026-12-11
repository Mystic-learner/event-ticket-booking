from decimal import Decimal

from sqlalchemy.orm import Session

from app.models import Booking, BookingStatus
from app.repositories.booking_repository import BookingRepository
from app.repositories.event_repository import EventRepository
from tests.support.bookings import add_user
from tests.support.clock import DEFAULT_START
from tests.support.events import build_event


def test_added_booking_is_stored_and_found_by_id(db_session: Session):
    user_id = add_user(db_session)
    event = EventRepository(db_session).add(build_event())
    repository = BookingRepository(db_session)

    added = repository.add(
        Booking(
            user_id=user_id,
            event_id=event.id,
            tickets=2,
            unit_price=Decimal("49.99"),
            total_price=Decimal("99.98"),
            booked_at=DEFAULT_START,
            status=BookingStatus.CONFIRMED.value,
        )
    )
    db_session.commit()
    found = repository.get_by_id(added.id)

    assert found is not None
    assert (found.user_id, found.event_id, found.tickets) == (user_id, event.id, 2)
    assert found.total_price == Decimal("99.98")
    assert found.booked_at == DEFAULT_START
    assert found.status == BookingStatus.CONFIRMED
