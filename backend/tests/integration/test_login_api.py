from datetime import timedelta

from fastapi.testclient import TestClient

from app.core.settings import Settings
from app.core.tokens import TokenService
from tests.support.api import login, register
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
