from datetime import datetime
from decimal import Decimal

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.engine import Engine

from tests.support.api import user_headers
from tests.support.clock import DEFAULT_START
from tests.support.events import seed_event


def test_a_signed_in_user_books_tickets(client: TestClient, engine: Engine):
    event_id = seed_event(engine, seats_available=10, price=Decimal("49.99"))
    headers = user_headers(client)

    response = client.post(f"/api/events/{event_id}/book", json={"tickets": 3}, headers=headers)

    assert response.status_code == 201
    body = response.json()
    assert isinstance(body.pop("id"), int)
    assert datetime.fromisoformat(body.pop("booked_at")) == DEFAULT_START
    assert body == {
        "event_id": event_id,
        "tickets": 3,
        "unit_price": 49.99,
        "total_price": 149.97,
        "status": "confirmed",
    }
    listed = client.get("/api/events", headers=headers).json()
    assert [event["seats_available"] for event in listed] == [7]


@pytest.mark.parametrize(
    "payload",
    [
        {"tickets": 0},
        {"tickets": -5},
        {"tickets": 1.5},
        {"tickets": "2"},
        {"tickets": True},
        {"tickets": 10**20},
        {},
        {"tickets": 1, "user_id": 99},
    ],
)
def test_booking_rejects_invalid_ticket_counts_and_keeps_the_seats(
    client: TestClient, engine: Engine, payload: dict
):
    event_id = seed_event(engine, seats_available=10)
    headers = user_headers(client)

    response = client.post(f"/api/events/{event_id}/book", json=payload, headers=headers)

    assert response.status_code == 422
    assert response.json()["error"]["code"] == "VALIDATION_ERROR"
    listed = client.get("/api/events", headers=headers).json()
    assert [event["seats_available"] for event in listed] == [10]
