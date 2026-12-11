from fastapi.testclient import TestClient
from sqlalchemy.engine import Engine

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
