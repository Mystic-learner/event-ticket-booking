"""Password hashing."""

from argon2 import PasswordHasher as Argon2Hasher
from argon2.exceptions import InvalidHashError, VerificationError, VerifyMismatchError


class PasswordHasher:
    """Hashes and verifies passwords with Argon2id."""

    def __init__(self) -> None:
        self._argon2 = Argon2Hasher()

    def hash(self, password: str) -> str:
        """Return a salted Argon2 hash of the password."""
        return self._argon2.hash(password)

    def verify(self, password: str, hashed: str) -> bool:
        """Return True when the password matches the hash; never raise on bad hashes."""
        try:
            return self._argon2.verify(hashed, password)
        except (VerifyMismatchError, VerificationError, InvalidHashError):
            return False
