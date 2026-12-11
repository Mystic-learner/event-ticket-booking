from sqlalchemy.orm import Session

from app.repositories.event_repository import EventRepository
from tests.support.events import build_event


def test_released_seats_are_added_back(db_session: Session):
    repository = EventRepository(db_session)
    event = repository.add(build_event(seats_available=2))

    repository.release_seats(event, 3)

    assert event.seats_available == 5
