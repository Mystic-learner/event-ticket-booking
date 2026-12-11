from datetime import timedelta

from fastapi.testclient import TestClient
from sqlalchemy.engine import Engine

from tests.support.api import user_headers
from tests.support.clock import DEFAULT_START
from tests.support.events import seed_event


def test_list_returns_upcoming_events_soonest_first(client: TestClient, engine: Engine):
    seed_event(engine, code="LATE", starts_at=DEFAULT_START + timedelta(days=10))
    seed_event(engine, code="PAST", starts_at=DEFAULT_START - timedelta(hours=1))
    seed_event(engine, code="NOW", starts_at=DEFAULT_START)
    seed_event(engine, code="SOON", starts_at=DEFAULT_START + timedelta(hours=1))

    response = client.get("/api/events", headers=user_headers(client))

    assert response.status_code == 200
    assert [event["code"] for event in response.json()] == ["SOON", "LATE"]


def test_list_requires_a_token(client: TestClient):
    response = client.get("/api/events")

    assert response.status_code == 401
    assert response.json()["error"]["code"] == "UNAUTHENTICATED"
