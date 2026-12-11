from decimal import Decimal

import pytest
from sqlalchemy.orm import Session

from app.core.errors import DuplicateEventCodeError
from app.repositories.event_repository import EventRepository
from tests.support.events import STARTS_AT, build_event


def test_added_event_is_stored_and_found_by_id_and_by_code(db_session: Session):
    repository = EventRepository(db_session)

    added = repository.add(build_event())
    db_session.commit()
    by_id = repository.get_by_id(added.id)
    by_code = repository.get_by_code("EVT-1")

    assert by_id is not None
    assert by_code is not None
    assert by_id.id == by_code.id == added.id
    assert by_id.starts_at == STARTS_AT
    assert by_id.price == Decimal("49.99")
    assert by_id.seats_available == 100


def test_unknown_id_and_code_are_not_found(db_session: Session):
    repository = EventRepository(db_session)

    assert repository.get_by_id(999) is None
    assert repository.get_by_code("NOPE") is None


def test_a_second_event_with_the_same_code_is_rejected(db_session: Session):
    repository = EventRepository(db_session)
    repository.add(build_event())
    db_session.commit()

    with pytest.raises(DuplicateEventCodeError):
        repository.add(build_event(name="Another night"))

    assert repository.get_by_code("EVT-1") is not None
