from decimal import Decimal

import pytest
from sqlalchemy.orm import Session

from app.core.errors import DuplicateEventCodeError
from app.repositories.event_repository import EventRepository
from app.services.event_service import EventDetails, EventService
from tests.support.clock import FixedClock
from tests.support.events import STARTS_AT


def build_service(session: Session) -> EventService:
    return EventService(EventRepository(session), FixedClock())


def make_details(**overrides: object) -> EventDetails:
    fields: dict[str, object] = {
        "code": "EVT-1",
        "name": "Rock Night",
        "venue": "Grand Arena",
        "category": "concert",
        "starts_at": STARTS_AT,
        "price": Decimal("49.99"),
        **overrides,
    }
    return EventDetails(**fields)


def test_create_normalises_code_text_fields_and_category(db_session: Session):
    details = make_details(
        code=" ab-1 ", name="  Rock Night ", venue=" Grand Arena ", category=" Concert "
    )

    event = build_service(db_session).create(details, seats_available=50)

    assert (event.code, event.name, event.venue, event.category) == (
        "AB-1",
        "Rock Night",
        "Grand Arena",
        "concert",
    )
    assert event.seats_available == 50


def test_create_rejects_a_code_that_differs_only_by_case(db_session: Session):
    service = build_service(db_session)
    service.create(make_details(code="ab-1"), seats_available=5)
    db_session.commit()

    with pytest.raises(DuplicateEventCodeError):
        service.create(make_details(code="AB-1"), seats_available=5)
