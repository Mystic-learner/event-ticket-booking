from fastapi.testclient import TestClient
from sqlalchemy.engine import Engine

from tests.support.api import admin_headers
from tests.support.events import event_payload


def test_event_codes_are_stored_uppercase(client: TestClient, engine: Engine):
    response = client.post(
        "/api/events", json=event_payload(code=" ab-1 "), headers=admin_headers(client, engine)
    )

    assert response.status_code == 201
    assert response.json()["code"] == "AB-1"


def test_a_duplicate_code_in_any_case_is_rejected_with_409(client: TestClient, engine: Engine):
    headers = admin_headers(client, engine)
    assert client.post("/api/events", json=event_payload(), headers=headers).status_code == 201

    response = client.post("/api/events", json=event_payload(code="evt-1"), headers=headers)

    assert response.status_code == 409
    assert response.json()["error"]["code"] == "DUPLICATE_EVENT_CODE"


def test_an_event_that_already_started_can_be_created(client: TestClient, engine: Engine):
    payload = event_payload(starts_at="2025-01-01T00:00:00Z")

    response = client.post("/api/events", json=payload, headers=admin_headers(client, engine))

    assert response.status_code == 201
