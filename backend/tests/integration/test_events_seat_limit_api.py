from fastapi.testclient import TestClient
from sqlalchemy.engine import Engine

from tests.support.api import admin_headers
from tests.support.events import event_payload


def test_create_rejects_a_seat_count_above_one_million(client: TestClient, engine: Engine):
    response = client.post(
        "/api/events",
        json=event_payload(seats_available=1_000_001),
        headers=admin_headers(client, engine),
    )

    assert response.status_code == 422
    assert response.json()["error"]["code"] == "VALIDATION_ERROR"
    assert "seats_available" in response.json()["error"]["message"]


def test_create_accepts_exactly_one_million_seats(client: TestClient, engine: Engine):
    response = client.post(
        "/api/events",
        json=event_payload(seats_available=1_000_000),
        headers=admin_headers(client, engine),
    )

    assert response.status_code == 201
