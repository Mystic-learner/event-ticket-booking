from datetime import timedelta

import pytest

from app.core.errors import UnauthenticatedError
from app.core.tokens import TokenService
from tests.support.clock import FixedClock


def test_token_is_rejected_once_its_lifetime_has_passed(
    token_service: TokenService, clock: FixedClock, token_ttl: timedelta
):
    token = token_service.issue(user_id=7)
    clock.advance(token_ttl + timedelta(seconds=1))

    with pytest.raises(UnauthenticatedError):
        token_service.decode(token)
