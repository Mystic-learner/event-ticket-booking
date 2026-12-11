from datetime import datetime

from fastapi.testclient import TestClient
from sqlalchemy.engine import Engine

from tests.support.api import admin_headers
from tests.support.events import STARTS_AT, event_payload


def test_admin_creates_an_event(client: TestClient, engine: Engine):
    response = client.post(
        "/api/events", json=event_payload(), headers=admin_headers(client, engine)
    )

    assert response.status_code == 201
    body = response.json()
    assert isinstance(body.pop("id"), int)
    assert datetime.fromisoformat(body.pop("starts_at")) == STARTS_AT
    assert body == {
        "code": "EVT-1",
        "name": "Rock Night",
        "venue": "Grand Arena",
        "category": "concert",
        "price": 49.99,
        "seats_available": 100,
    }
