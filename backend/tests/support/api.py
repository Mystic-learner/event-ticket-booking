"""Helpers for driving the authentication API in tests."""

from fastapi.testclient import TestClient
from httpx import Response

PASSWORD = "s3cret-pass-phrase"
EMAIL = "asha@example.com"


def register(client: TestClient, **overrides: object) -> Response:
    """Register a user; keyword arguments override the default payload fields."""
    payload = {"name": "Asha Rao", "email": EMAIL, "password": PASSWORD, **overrides}
    return client.post("/api/auth/register", json=payload)


def login(client: TestClient, email: str = EMAIL, password: str = PASSWORD) -> Response:
    """Log in with the given credentials."""
    return client.post("/api/auth/login", json={"email": email, "password": password})


def login_headers(client: TestClient) -> dict[str, str]:
    """Log in as the default user and return the Authorization header for later requests."""
    token = login(client).json()["access_token"]
    return {"Authorization": f"Bearer {token}"}
