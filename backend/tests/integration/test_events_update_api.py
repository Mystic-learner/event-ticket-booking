from datetime import UTC, datetime

from fastapi.testclient import TestClient
from sqlalchemy.engine import Engine

from tests.support.api import admin_headers
from tests.support.events import event_payload, seed_event


def test_admin_updates_the_details_of_an_event(client: TestClient, engine: Engine):
    event_id = seed_event(engine, seats_available=40)
    payload = event_payload(
        code="new-1",
        name="Jazz Night",
        venue="Blue Hall",
        category="Theatre",
        starts_at="2026-04-02T19:30:00+05:30",
        price=20,
    )
    del payload["seats_available"]

    response = client.put(
        f"/api/events/{event_id}", json=payload, headers=admin_headers(client, engine)
    )

    assert response.status_code == 200
    body = response.json()
    assert datetime.fromisoformat(body.pop("starts_at")) == datetime(2026, 4, 2, 14, 0, tzinfo=UTC)
    assert body == {
        "id": event_id,
        "code": "NEW-1",
        "name": "Jazz Night",
        "venue": "Blue Hall",
        "category": "theatre",
        "price": 20,
        "seats_available": 40,
    }


def test_update_cannot_change_the_seat_count(client: TestClient, engine: Engine):
    event_id = seed_event(engine, seats_available=40)

    response = client.put(
        f"/api/events/{event_id}",
        json=event_payload(seats_available=500),
        headers=admin_headers(client, engine),
    )

    assert response.status_code == 422
    assert response.json()["error"]["code"] == "VALIDATION_ERROR"


def test_update_rejects_a_code_used_by_another_event(client: TestClient, engine: Engine):
    seed_event(engine, code="FIRST")
    second_id = seed_event(engine, code="SECOND")
    payload = event_payload(code="first")
    del payload["seats_available"]

    response = client.put(
        f"/api/events/{second_id}", json=payload, headers=admin_headers(client, engine)
    )

    assert response.status_code == 409
    assert response.json()["error"]["code"] == "DUPLICATE_EVENT_CODE"


def test_update_of_an_unknown_event_answers_404(client: TestClient, engine: Engine):
    payload = event_payload()
    del payload["seats_available"]

    response = client.put("/api/events/999", json=payload, headers=admin_headers(client, engine))

    assert response.status_code == 404
    assert response.json()["error"]["code"] == "EVENT_NOT_FOUND"
