from datetime import timedelta

import pytest
from fastapi.testclient import TestClient

from app.core.settings import Settings
from app.core.tokens import TokenService
from tests.support.api import PASSWORD, login, register
from tests.support.clock import FixedClock


def test_login_returns_a_bearer_token_for_the_user(
    client: TestClient, settings: Settings, clock: FixedClock
):
    registered = register(client).json()

    response = login(client, email="ASHA@example.com")

    assert response.status_code == 200
    body = response.json()
    assert body["token_type"] == "bearer"
    assert body["user"] == registered
    lifetime = timedelta(minutes=settings.access_token_expire_minutes)
    verifier = TokenService(settings.jwt_secret, lifetime, clock)
    assert verifier.decode(body["access_token"]).user_id == registered["id"]


def test_wrong_password_and_unknown_email_get_the_same_401_response(client: TestClient):
    register(client)

    wrong_password = login(client, password="wrong-password-1")
    unknown_email = login(client, email="nobody@example.com")

    assert wrong_password.status_code == unknown_email.status_code == 401
    assert wrong_password.json() == unknown_email.json()
    assert wrong_password.json()["error"]["code"] == "INVALID_CREDENTIALS"


@pytest.mark.parametrize(
    "payload",
    [
        {"email": "asha@example.com", "password": ""},
        {"email": "asha@example.com", "password": "a" * 129},
        {"email": "", "password": PASSWORD},
        {"email": "asha@example.com"},
        {"password": PASSWORD},
    ],
)
def test_login_rejects_incomplete_or_oversized_payloads(client: TestClient, payload: dict):
    response = client.post("/api/auth/login", json=payload)

    assert response.status_code == 422
    assert response.json()["error"]["code"] == "VALIDATION_ERROR"
