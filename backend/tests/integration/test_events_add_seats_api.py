import pytest
from fastapi.testclient import TestClient
from sqlalchemy.engine import Engine

from app.models.event import MAX_SEATS
from tests.support.api import admin_headers
from tests.support.events import seed_event


def test_admin_adds_seats_and_the_new_total_accumulates(client: TestClient, engine: Engine):
    event_id = seed_event(engine, seats_available=40)
    headers = admin_headers(client, engine)

    first = client.post(f"/api/events/{event_id}/add-seats", json={"seats": 50}, headers=headers)
    second = client.post(f"/api/events/{event_id}/add-seats", json={"seats": 10}, headers=headers)

    assert first.status_code == 200
    assert first.json()["id"] == event_id
    assert first.json()["seats_available"] == 90
    assert second.json()["seats_available"] == 100


@pytest.mark.parametrize(
    "payload",
    [
        {"seats": 0},
        {"seats": -5},
        {"seats": 1.5},
        {"seats": "10"},
        {"seats": True},
        {"seats": 1_000_001},
        {},
        {"seats": 5, "role": "admin"},
    ],
)
def test_add_seats_rejects_invalid_counts_and_changes_nothing(
    client: TestClient, engine: Engine, payload: dict
):
    event_id = seed_event(engine, seats_available=40)
    headers = admin_headers(client, engine)

    response = client.post(f"/api/events/{event_id}/add-seats", json=payload, headers=headers)

    assert response.status_code == 422
    assert response.json()["error"]["code"] == "VALIDATION_ERROR"
    listed = client.get("/api/events", headers=headers).json()
    assert [event["seats_available"] for event in listed] == [40]


def test_add_seats_to_an_unknown_event_answers_404(client: TestClient, engine: Engine):
    response = client.post(
        "/api/events/999/add-seats", json={"seats": 5}, headers=admin_headers(client, engine)
    )

    assert response.status_code == 404
    assert response.json()["error"]["code"] == "EVENT_NOT_FOUND"


def test_add_seats_refuses_to_exceed_the_per_event_limit(client: TestClient, engine: Engine):
    event_id = seed_event(engine, seats_available=MAX_SEATS - 10)
    headers = admin_headers(client, engine)
    url = f"/api/events/{event_id}/add-seats"

    refused = client.post(url, json={"seats": 11}, headers=headers)
    accepted = client.post(url, json={"seats": 10}, headers=headers)

    assert refused.status_code == 409
    assert refused.json()["error"]["code"] == "SEAT_LIMIT_EXCEEDED"
    assert accepted.status_code == 200
    assert accepted.json()["seats_available"] == MAX_SEATS
