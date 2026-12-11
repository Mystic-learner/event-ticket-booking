from fastapi.testclient import TestClient
from sqlalchemy.engine import Engine

from tests.support.api import user_headers
from tests.support.events import seed_event


def test_booking_requires_a_token(client: TestClient):
    response = client.post("/api/events/1/book", json={"tickets": 1})

    assert response.status_code == 401
    assert response.json()["error"]["code"] == "UNAUTHENTICATED"


def test_overbooking_answers_409(client: TestClient, engine: Engine):
    event_id = seed_event(engine, seats_available=1)

    response = client.post(
        f"/api/events/{event_id}/book", json={"tickets": 2}, headers=user_headers(client)
    )

    assert response.status_code == 409
    assert response.json()["error"]["code"] == "NOT_ENOUGH_SEATS"
