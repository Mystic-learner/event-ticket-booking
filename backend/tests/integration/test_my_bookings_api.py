from fastapi.testclient import TestClient
from sqlalchemy.engine import Engine

from tests.support.api import user_headers
from tests.support.events import seed_event


def test_my_bookings_show_the_event_and_whether_they_can_be_cancelled(
    client: TestClient, engine: Engine
):
    event_id = seed_event(engine, name="Rock Night", venue="Grand Arena")
    headers = user_headers(client)
    url = f"/api/events/{event_id}/book"
    first = client.post(url, json={"tickets": 1}, headers=headers).json()
    second = client.post(url, json={"tickets": 2}, headers=headers).json()
    client.post(f"/api/bookings/{first['id']}/cancel", headers=headers)

    response = client.get("/api/bookings/me", headers=headers)

    assert response.status_code == 200
    items = response.json()
    assert [item["id"] for item in items] == [second["id"], first["id"]]
    assert [item["status"] for item in items] == ["confirmed", "cancelled"]
    assert [item["can_cancel"] for item in items] == [True, False]
    assert (items[0]["event_name"], items[0]["venue"]) == ("Rock Night", "Grand Arena")
    assert "starts_at" in items[0]
