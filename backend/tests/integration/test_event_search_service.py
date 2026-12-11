from datetime import timedelta
from decimal import Decimal

import pytest
from sqlalchemy.orm import Session

from app.core.errors import InvalidSearchError
from app.repositories.event_filter import EventFilter
from app.repositories.event_repository import EventRepository
from app.services.event_service import EventService
from tests.support.clock import DEFAULT_START, FixedClock
from tests.support.events import build_event

TOMORROW = DEFAULT_START + timedelta(days=1)


def build_service(session: Session) -> EventService:
    return EventService(EventRepository(session), FixedClock())


def test_search_ignores_blank_text_and_matches_category_in_any_case(db_session: Session):
    repository = EventRepository(db_session)
    repository.add(build_event(code="A", category="concert", starts_at=TOMORROW))
    repository.add(build_event(code="B", category="theatre", starts_at=TOMORROW))

    found = build_service(db_session).search(
        EventFilter(name="   ", venue="", category=" CONCERT ")
    )

    assert [event.code for event in found] == ["A"]


@pytest.mark.parametrize(
    "filters",
    [
        EventFilter(date_from=TOMORROW + timedelta(days=1), date_to=TOMORROW),
        EventFilter(min_price=Decimal("20"), max_price=Decimal("10")),
    ],
)
def test_search_rejects_reversed_ranges(db_session: Session, filters: EventFilter):
    with pytest.raises(InvalidSearchError):
        build_service(db_session).search(filters)
