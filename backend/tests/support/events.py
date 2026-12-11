"""Builders for events used by the tests."""

from datetime import UTC, datetime
from decimal import Decimal

from sqlalchemy.engine import Engine
from sqlalchemy.orm import Session

from app.models import Event

STARTS_AT = datetime(2026, 3, 1, 18, 0, tzinfo=UTC)


def build_event(**overrides: object) -> Event:
    """Build an unsaved event; keyword arguments override the default fields."""
    fields: dict[str, object] = {
        "code": "EVT-1",
        "name": "Rock Night",
        "venue": "Grand Arena",
        "category": "concert",
        "starts_at": STARTS_AT,
        "price": Decimal("49.99"),
        "seats_available": 100,
        **overrides,
    }
    return Event(**fields)


def seed_event(engine: Engine, **overrides: object) -> int:
    """Insert an event straight into the database and return its id."""
    with Session(engine) as session:
        event = build_event(**overrides)
        session.add(event)
        session.commit()
        return event.id


def event_payload(**overrides: object) -> dict[str, object]:
    """Request body for creating an event; keyword arguments override the defaults."""
    return {
        "code": "EVT-1",
        "name": "Rock Night",
        "venue": "Grand Arena",
        "category": "concert",
        "starts_at": "2026-03-01T18:00:00Z",
        "price": 49.99,
        "seats_available": 100,
        **overrides,
    }
