"""Fixtures that build a real application on the test database."""

from collections.abc import Iterator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.engine import Engine
from sqlalchemy.orm import Session

from app.core.security import PasswordHasher
from app.core.settings import Settings
from app.main import create_app
from app.repositories.user_repository import UserRepository
from app.services.auth_service import AuthService
from tests.support.clock import FixedClock

TEST_SECRET = "integration-test-secret-key-at-least-32-bytes"
ALLOWED_ORIGIN = "https://app.example.test"


@pytest.fixture
def clock() -> FixedClock:
    return FixedClock()


@pytest.fixture
def settings() -> Settings:
    return Settings(_env_file=None, jwt_secret=TEST_SECRET, cors_origins=[ALLOWED_ORIGIN])


@pytest.fixture
def client(
    engine: Engine, fresh_schema: None, settings: Settings, clock: FixedClock
) -> Iterator[TestClient]:
    app = create_app(settings=settings, engine=engine, clock=clock)
    with TestClient(app, raise_server_exceptions=False) as test_client:
        yield test_client


@pytest.fixture
def auth_service(db_session: Session) -> AuthService:
    return AuthService(UserRepository(db_session), PasswordHasher())
