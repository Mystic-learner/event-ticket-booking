from fastapi.testclient import TestClient
from sqlalchemy.engine import Engine

from tests.support.api import admin_headers
from tests.support.events import seed_event


def test_admin_deletes_an_event(client: TestClient, engine: Engine):
    event_id = seed_event(engine)
    headers = admin_headers(client, engine)

    response = client.delete(f"/api/events/{event_id}", headers=headers)

    assert response.status_code == 204
    assert response.content == b""
    assert client.get("/api/events", headers=headers).json() == []


def test_delete_of_an_unknown_event_answers_404(client: TestClient, engine: Engine):
    response = client.delete("/api/events/999", headers=admin_headers(client, engine))

    assert response.status_code == 404
    assert response.json()["error"]["code"] == "EVENT_NOT_FOUND"
