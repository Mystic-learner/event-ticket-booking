import pytest
from fastapi.testclient import TestClient

from tests.support.api import register


def test_register_creates_a_user_and_never_returns_the_password(client: TestClient):
    response = register(client)

    assert response.status_code == 201
    body = response.json()
    assert isinstance(body.pop("id"), int)
    assert body == {"name": "Asha Rao", "email": "asha@example.com", "role": "user"}


def test_register_rejects_a_role_and_creates_no_account(client: TestClient):
    rejected = register(client, role="admin")

    assert rejected.status_code == 422
    assert rejected.json()["error"]["code"] == "VALIDATION_ERROR"
    assert "role" in rejected.json()["error"]["message"]
    assert register(client).status_code == 201


@pytest.mark.parametrize(
    "overrides",
    [
        {"password": "a" * 7},
        {"password": "a" * 129},
        {"email": "not-an-email"},
        {"name": "   "},
        {"name": "n" * 101},
    ],
)
def test_register_rejects_invalid_fields(client: TestClient, overrides: dict[str, str]):
    response = register(client, **overrides)

    assert response.status_code == 422
    assert response.json()["error"]["code"] == "VALIDATION_ERROR"


@pytest.mark.parametrize("password", ["a" * 8, "a" * 128])
def test_register_accepts_passwords_at_the_length_limits(client: TestClient, password: str):
    assert register(client, password=password).status_code == 201


def test_register_rejects_a_duplicate_email_in_any_case(client: TestClient):
    assert register(client).status_code == 201

    response = register(client, email="ASHA@example.com")

    assert response.status_code == 409
    assert response.json()["error"]["code"] == "DUPLICATE_EMAIL"
