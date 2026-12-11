from datetime import UTC, datetime, timedelta
from decimal import Decimal

from sqlalchemy.orm import Session

from app.repositories.event_filter import EventFilter
from app.repositories.event_repository import EventRepository
from tests.support.events import build_event

NOW = datetime(2026, 1, 1, 12, 0, tzinfo=UTC)
LATER = NOW + timedelta(days=1)


def search(session: Session, **criteria: object) -> list[str]:
    """Codes of the upcoming events matching the criteria, in result order."""
    events = EventRepository(session).search(NOW, EventFilter(**criteria))
    return [event.code for event in events]


def test_name_and_venue_match_case_insensitive_substrings_of_upcoming_events(db_session: Session):
    repository = EventRepository(db_session)
    repository.add(build_event(code="A", name="Rock Night", venue="Grand Arena", starts_at=LATER))
    repository.add(build_event(code="B", name="Jazz Night", venue="Blue Hall", starts_at=LATER))
    past = NOW - timedelta(days=1)
    repository.add(build_event(code="C", name="Rock Revival", venue="Old Arena", starts_at=past))

    assert search(db_session, name="rOCK") == ["A"]
    assert search(db_session, venue="ARENA") == ["A"]
    assert search(db_session, name="night", venue="hall") == ["B"]
    assert search(db_session) == ["A", "B"]


def test_percent_and_underscore_in_a_search_term_are_matched_literally(db_session: Session):
    repository = EventRepository(db_session)
    repository.add(build_event(code="A", name="100% Fun", starts_at=LATER))
    repository.add(build_event(code="B", name="Plain night", starts_at=LATER))
    repository.add(build_event(code="C", name="a_b gig", starts_at=LATER))
    repository.add(build_event(code="D", name="axb gig", starts_at=LATER))

    assert search(db_session, name="%") == ["A"]
    assert search(db_session, name="a_b") == ["C"]


def test_category_matches_exactly(db_session: Session):
    repository = EventRepository(db_session)
    repository.add(build_event(code="A", category="concert", starts_at=LATER))
    repository.add(build_event(code="B", category="theatre", starts_at=LATER))
    repository.add(build_event(code="C", category="concerto", starts_at=LATER))

    assert search(db_session, category="concert") == ["A"]


def test_price_range_is_inclusive_at_both_ends(db_session: Session):
    repository = EventRepository(db_session)
    for code, price in [("P10", "10"), ("P20", "20"), ("P30", "30")]:
        repository.add(build_event(code=code, price=Decimal(price), starts_at=LATER))

    assert search(db_session, min_price=Decimal("20")) == ["P20", "P30"]
    assert search(db_session, max_price=Decimal("20")) == ["P10", "P20"]
    assert search(db_session, min_price=Decimal("15"), max_price=Decimal("25")) == ["P20"]


def test_date_range_is_inclusive_at_both_ends(db_session: Session):
    repository = EventRepository(db_session)
    for days in (1, 2, 3):
        repository.add(build_event(code=f"D{days}", starts_at=NOW + timedelta(days=days)))
    second_day = NOW + timedelta(days=2)

    assert search(db_session, date_from=second_day) == ["D2", "D3"]
    assert search(db_session, date_to=second_day) == ["D1", "D2"]
    assert search(db_session, date_from=second_day, date_to=second_day) == ["D2"]
