from fastapi.testclient import TestClient

from tests.support.api import register


def test_register_creates_a_user_and_never_returns_the_password(client: TestClient):
    response = register(client)

    assert response.status_code == 201
    body = response.json()
    assert isinstance(body.pop("id"), int)
    assert body == {"name": "Asha Rao", "email": "asha@example.com", "role": "user"}
