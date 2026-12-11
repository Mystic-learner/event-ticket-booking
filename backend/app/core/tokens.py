"""Signed access tokens."""

from dataclasses import dataclass
from datetime import UTC, datetime, timedelta

import jwt

from app.core.clock import Clock
from app.core.errors import UnauthenticatedError

ALGORITHM = "HS256"
REQUIRED_CLAIMS = ["sub", "iat", "exp"]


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
        issued_at = self._clock.now()
        payload = {
            "sub": str(user_id),
            "iat": int(issued_at.timestamp()),
            "exp": int((issued_at + self._ttl).timestamp()),
        }
        return jwt.encode(payload, self._secret, algorithm=ALGORITHM)

    def decode(self, token: str) -> TokenClaims:
        """Return the claims of a valid token or raise UnauthenticatedError."""
        try:
            payload = jwt.decode(
                token,
                self._secret,
                algorithms=[ALGORITHM],
                options={"verify_exp": False, "verify_iat": False, "require": REQUIRED_CLAIMS},
            )
        except jwt.PyJWTError as error:
            raise UnauthenticatedError("Invalid token") from error
        claims = TokenClaims(
            user_id=int(payload["sub"]),
            issued_at=datetime.fromtimestamp(payload["iat"], UTC),
            expires_at=datetime.fromtimestamp(payload["exp"], UTC),
        )
        if claims.expires_at <= self._clock.now():
            raise UnauthenticatedError("Token has expired")
        return claims
