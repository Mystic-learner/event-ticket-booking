from datetime import timedelta

import pytest

from app.core.errors import UnauthenticatedError
from app.core.tokens import TokenService
from tests.support.clock import FixedClock
from tests.unit.conftest import OTHER_SECRET


def test_a_string_that_is_not_a_jwt_is_rejected(token_service: TokenService):
    with pytest.raises(UnauthenticatedError):
        token_service.decode("not-a-jwt")


def test_a_token_signed_with_another_secret_is_rejected(
    token_service: TokenService, clock: FixedClock, token_ttl: timedelta
):
    foreign = TokenService(secret=OTHER_SECRET, ttl=token_ttl, clock=clock).issue(user_id=1)

    with pytest.raises(UnauthenticatedError):
        token_service.decode(foreign)
