from datetime import timedelta

import pytest
from fastapi.testclient import TestClient

from app.core.settings import Settings
from tests.support.api import login_headers, register
from tests.support.clock import FixedClock


def test_me_returns_the_authenticated_user(client: TestClient):
    registered = register(client).json()

    response = client.get("/api/auth/me", headers=login_headers(client))

    assert response.status_code == 200
    assert response.json() == registered


def test_me_requires_a_token(client: TestClient):
    response = client.get("/api/auth/me")

    assert response.status_code == 401
    assert response.json()["error"]["code"] == "UNAUTHENTICATED"


@pytest.mark.parametrize(
    "header", ["Basic dXNlcjpwYXNz", "Bearer", "Bearer not-a-jwt", "Token abc"]
)
def test_me_rejects_malformed_authorization_headers(client: TestClient, header: str):
    response = client.get("/api/auth/me", headers={"Authorization": header})

    assert response.status_code == 401
    assert response.json()["error"]["code"] == "UNAUTHENTICATED"


def test_me_rejects_an_expired_token(client: TestClient, clock: FixedClock, settings: Settings):
    register(client)
    headers = login_headers(client)
    clock.advance(timedelta(minutes=settings.access_token_expire_minutes, seconds=1))

    response = client.get("/api/auth/me", headers=headers)

    assert response.status_code == 401
    assert response.json()["error"]["code"] == "UNAUTHENTICATED"


def test_me_rejects_a_valid_token_for_a_user_that_does_not_exist(client: TestClient):
    token = client.app.state.token_service.issue(user_id=9999)

    response = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})

    assert response.status_code == 401
    assert response.json()["error"]["code"] == "UNAUTHENTICATED"
