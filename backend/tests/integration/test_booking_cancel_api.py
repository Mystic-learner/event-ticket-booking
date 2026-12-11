from fastapi.testclient import TestClient
from sqlalchemy.engine import Engine

from tests.support.api import user_headers
from tests.support.events import seed_event


def test_a_user_cancels_their_booking(client: TestClient, engine: Engine):
    event_id = seed_event(engine, seats_available=10)
    headers = user_headers(client)
    booking = client.post(
        f"/api/events/{event_id}/book", json={"tickets": 2}, headers=headers
    ).json()

    response = client.post(f"/api/bookings/{booking['id']}/cancel", headers=headers)

    assert response.status_code == 200
    assert response.json()["status"] == "cancelled"
    listed = client.get("/api/events", headers=headers).json()
    assert [event["seats_available"] for event in listed] == [10]
