from fastapi.testclient import TestClient
from sqlalchemy.engine import Engine

from tests.support.api import admin_headers, user_headers
from tests.support.events import seed_event


def test_an_event_with_bookings_cannot_be_deleted(client: TestClient, engine: Engine):
    event_id = seed_event(engine)
    buyer = user_headers(client)
    booked = client.post(f"/api/events/{event_id}/book", json={"tickets": 1}, headers=buyer)
    assert booked.status_code == 201

    response = client.delete(f"/api/events/{event_id}", headers=admin_headers(client, engine))

    assert response.status_code == 409
    assert response.json()["error"]["code"] == "EVENT_HAS_BOOKINGS"
    assert len(client.get("/api/events", headers=buyer).json()) == 1
