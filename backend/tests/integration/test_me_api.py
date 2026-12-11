from fastapi.testclient import TestClient

from tests.support.api import login_headers, register


def test_me_returns_the_authenticated_user(client: TestClient):
    registered = register(client).json()

    response = client.get("/api/auth/me", headers=login_headers(client))

    assert response.status_code == 200
    assert response.json() == registered
