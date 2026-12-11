from datetime import timedelta
from decimal import Decimal

from fastapi.testclient import TestClient
from sqlalchemy.engine import Engine

from tests.support.api import user_headers
from tests.support.clock import DEFAULT_START
from tests.support.events import seed_event


def seed_catalogue(engine: Engine) -> None:
    """Three upcoming events (A, B, C) and one that has already started (D)."""
    seed_event(
        engine,
        code="A",
        name="Rock Night",
        venue="Grand Arena",
        category="concert",
        price=Decimal("50"),
        starts_at=DEFAULT_START + timedelta(days=2),
    )
    seed_event(
        engine,
        code="B",
        name="Jazz Evening",
        venue="Blue Hall",
        category="theatre",
        price=Decimal("20"),
        starts_at=DEFAULT_START + timedelta(days=3),
    )
    seed_event(
        engine,
        code="C",
        name="Rock Classics",
        venue="Blue Hall",
        category="concert",
        price=Decimal("10"),
        starts_at=DEFAULT_START + timedelta(days=4),
    )
    seed_event(
        engine,
        code="D",
        name="Rock Old",
        venue="Grand Arena",
        category="concert",
        price=Decimal("50"),
        starts_at=DEFAULT_START - timedelta(days=1),
    )


def test_search_filters_upcoming_events_over_http(client: TestClient, engine: Engine):
    seed_catalogue(engine)
    headers = user_headers(client)

    def codes(**params: str) -> list[str]:
        response = client.get("/api/events/search", params=params, headers=headers)
        assert response.status_code == 200
        return [event["code"] for event in response.json()]

    assert codes() == ["A", "B", "C"]
    assert codes(name="rock") == ["A", "C"]
    assert codes(venue="BLUE") == ["B", "C"]
    assert codes(category="Concert") == ["A", "C"]
    assert codes(min_price="20", max_price="50") == ["A", "B"]
    assert codes(date_from="2026-01-04T12:00:00Z") == ["B", "C"]
    assert codes(date_to="2026-01-04T12:00:00Z") == ["A", "B"]
    assert codes(name="rock", category="concert", max_price="10") == ["C"]
    assert codes(name="no-such-event") == []


def test_search_requires_a_token(client: TestClient):
    response = client.get("/api/events/search")

    assert response.status_code == 401
    assert response.json()["error"]["code"] == "UNAUTHENTICATED"
