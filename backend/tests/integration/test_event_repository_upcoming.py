from datetime import UTC, datetime, timedelta

from sqlalchemy.orm import Session

from app.repositories.event_repository import EventRepository
from tests.support.events import build_event

NOW = datetime(2026, 1, 1, 12, 0, tzinfo=UTC)


def test_list_upcoming_returns_only_future_events_soonest_first(db_session: Session):
    repository = EventRepository(db_session)
    repository.add(build_event(code="LATE", starts_at=NOW + timedelta(days=10)))
    repository.add(build_event(code="PAST", starts_at=NOW - timedelta(seconds=1)))
    repository.add(build_event(code="NOW", starts_at=NOW))
    repository.add(build_event(code="SOON", starts_at=NOW + timedelta(hours=1)))

    upcoming = repository.list_upcoming(NOW)

    assert [event.code for event in upcoming] == ["SOON", "LATE"]
