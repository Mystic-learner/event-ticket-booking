import pytest
from fastapi.testclient import TestClient

from tests.support.api import user_headers
from tests.support.events import event_payload

ADMIN_ROUTES = [
    ("post", "/api/events"),
    ("put", "/api/events/1"),
    ("delete", "/api/events/1"),
]


@pytest.mark.parametrize(("method", "path"), ADMIN_ROUTES)
def test_admin_routes_answer_401_without_a_token(client: TestClient, method: str, path: str):
    response = client.request(method, path, json=event_payload())

    assert response.status_code == 401
    assert response.json()["error"]["code"] == "UNAUTHENTICATED"


@pytest.mark.parametrize(("method", "path"), ADMIN_ROUTES)
def test_admin_routes_answer_403_for_regular_users(client: TestClient, method: str, path: str):
    response = client.request(method, path, json=event_payload(), headers=user_headers(client))

    assert response.status_code == 403
    assert response.json()["error"]["code"] == "FORBIDDEN"
