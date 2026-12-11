from datetime import datetime

import pytest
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


@pytest.mark.parametrize(
    "overrides",
    [
        {"code": "   "},
        {"code": "has space"},
        {"code": "X" * 33},
        {"name": "   "},
        {"name": "N" * 201},
        {"venue": ""},
        {"category": ""},
        {"category": "c" * 51},
        {"price": -1},
        {"price": 10.999},
        {"price": 12345678901},
        {"seats_available": -1},
        {"seats_available": 1.5},
        {"seats_available": "10"},
        {"starts_at": "2026-03-01T18:00:00"},
        {"starts_at": "tomorrow"},
        {"id": 5},
    ],
)
def test_create_rejects_invalid_fields(client: TestClient, engine: Engine, overrides: dict):
    response = client.post(
        "/api/events", json=event_payload(**overrides), headers=admin_headers(client, engine)
    )

    assert response.status_code == 422
    assert response.json()["error"]["code"] == "VALIDATION_ERROR"


@pytest.mark.parametrize("overrides", [{"seats_available": 0}, {"price": 0}])
def test_create_accepts_zero_seats_and_a_free_price(
    client: TestClient, engine: Engine, overrides: dict
):
    response = client.post(
        "/api/events", json=event_payload(**overrides), headers=admin_headers(client, engine)
    )

    assert response.status_code == 201
