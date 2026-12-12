"""Concurrent bookings against a real PostgreSQL server."""

import os
from concurrent.futures import ThreadPoolExecutor
from datetime import timedelta
from threading import Barrier

import pytest
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.database import Base, make_engine
from app.core.errors import NotEnoughSeatsError
from app.models import Booking, Event
from tests.support.bookings import add_user, build_booking_service
from tests.support.clock import DEFAULT_START
from tests.support.events import seed_event

URL = os.environ.get("POSTGRES_TEST_URL")
pytestmark = [
    pytest.mark.concurrency,
    pytest.mark.skipif(not URL, reason="set POSTGRES_TEST_URL to run against PostgreSQL"),
]

BUYERS = 20
SEATS = 5


@pytest.fixture
def pg_engine():
    assert URL.rsplit("/", 1)[-1].endswith("_test"), "refusing to wipe a non-test database"
    engine = make_engine(URL)
    Base.metadata.drop_all(engine)
    Base.metadata.create_all(engine)
    yield engine
    Base.metadata.drop_all(engine)
    engine.dispose()


def test_concurrent_bookings_never_oversell(pg_engine):
    event_id = seed_event(
        pg_engine, seats_available=SEATS, starts_at=DEFAULT_START + timedelta(days=1)
    )
    with Session(pg_engine) as session:
        user_id = add_user(session)
    barrier = Barrier(BUYERS)

    def attempt(_: int) -> bool:
        barrier.wait()
        with Session(pg_engine) as session:
            try:
                build_booking_service(session).book(user_id, event_id, 1)
            except NotEnoughSeatsError:
                return False
            session.commit()
            return True

    with ThreadPoolExecutor(max_workers=BUYERS) as pool:
        results = list(pool.map(attempt, range(BUYERS)))

    assert results.count(True) == SEATS
    with Session(pg_engine) as session:
        assert session.get(Event, event_id).seats_available == 0
        assert session.scalar(select(func.count()).select_from(Booking)) == SEATS
