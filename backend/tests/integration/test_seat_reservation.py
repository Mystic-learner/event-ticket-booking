from sqlalchemy.orm import Session

from app.repositories.event_repository import EventRepository
from tests.support.events import build_event


def test_seats_are_taken_only_while_enough_remain(db_session: Session):
    repository = EventRepository(db_session)
    event = repository.add(build_event(seats_available=5))

    assert repository.reserve_seats(event, 6) is False
    assert event.seats_available == 5
    assert repository.reserve_seats(event, 5) is True
    assert event.seats_available == 0
    assert repository.reserve_seats(event, 1) is False
