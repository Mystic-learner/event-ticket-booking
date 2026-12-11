"""Signed access tokens."""

from dataclasses import dataclass
from datetime import datetime, timedelta

from app.core.clock import Clock

ALGORITHM = "HS256"


@dataclass(frozen=True)
class TokenClaims:
    """Verified contents of an access token."""

    user_id: int
    issued_at: datetime
    expires_at: datetime


class TokenService:
    """Issues and verifies HS256 JWT access tokens using an injected clock."""

    def __init__(self, secret: str, ttl: timedelta, clock: Clock) -> None:
        self._secret = secret
        self._ttl = ttl
        self._clock = clock

    def issue(self, user_id: int) -> str:
        """Return a signed token for the user."""
        raise NotImplementedError

    def decode(self, token: str) -> TokenClaims:
        """Return the claims of a valid token or raise UnauthenticatedError."""
        raise NotImplementedError
