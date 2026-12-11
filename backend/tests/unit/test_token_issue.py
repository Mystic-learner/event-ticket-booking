from datetime import timedelta

from app.core.tokens import TokenService
from tests.support.clock import FixedClock


def test_issued_token_carries_subject_and_times_from_the_clock(
    token_service: TokenService, clock: FixedClock, token_ttl: timedelta
):
    token = token_service.issue(user_id=42)

    claims = token_service.decode(token)

    assert claims.user_id == 42
    assert claims.issued_at == clock.now()
    assert claims.expires_at == clock.now() + token_ttl
