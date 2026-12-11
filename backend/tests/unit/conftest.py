from datetime import timedelta

import pytest

from app.core.tokens import TokenService
from tests.support.clock import FixedClock

TEST_SECRET = "test-secret-key-that-is-at-least-32-bytes-long"
OTHER_SECRET = "a-different-secret-key-of-32-bytes-or-more"


@pytest.fixture
def clock() -> FixedClock:
    return FixedClock()


@pytest.fixture
def token_ttl() -> timedelta:
    return timedelta(minutes=30)


@pytest.fixture
def token_service(clock: FixedClock, token_ttl: timedelta) -> TokenService:
    return TokenService(secret=TEST_SECRET, ttl=token_ttl, clock=clock)
