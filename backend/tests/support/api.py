"""Helpers for driving the API in tests."""

from fastapi.testclient import TestClient
from httpx import Response
from sqlalchemy.engine import Engine
from sqlalchemy.orm import Session

from app.core.security import PasswordHasher
from app.repositories.user_repository import UserRepository
from app.services.auth_service import AuthService

PASSWORD = "s3cret-pass-phrase"
EMAIL = "asha@example.com"
ADMIN_EMAIL = "root@example.com"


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


def user_headers(client: TestClient) -> dict[str, str]:
    """Register and log in the default user; return the Authorization header."""
    register(client)
    return login_headers(client)


def admin_headers(client: TestClient, engine: Engine) -> dict[str, str]:
    """Create an admin directly through the service, log in and return the header."""
    with Session(engine) as session:
        service = AuthService(UserRepository(session), PasswordHasher())
        service.create_admin("Root", ADMIN_EMAIL, PASSWORD)
        session.commit()
    token = login(client, ADMIN_EMAIL, PASSWORD).json()["access_token"]
    return {"Authorization": f"Bearer {token}"}
