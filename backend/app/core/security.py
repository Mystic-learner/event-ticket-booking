"""Password hashing."""

from argon2 import PasswordHasher as Argon2Hasher
from argon2.exceptions import InvalidHashError, VerificationError, VerifyMismatchError

DECOY_PASSWORD = "decoy-password-used-only-to-equalise-timing"


class PasswordHasher:
    """Hashes and verifies passwords with Argon2id."""

    def __init__(self) -> None:
        self._argon2 = Argon2Hasher()
        self._decoy_hash = self._argon2.hash(DECOY_PASSWORD)

    def hash(self, password: str) -> str:
        """Return a salted Argon2 hash of the password."""
        return self._argon2.hash(password)

    def verify(self, password: str, hashed: str) -> bool:
        """Return True when the password matches the hash; never raise on bad hashes."""
        try:
            return self._argon2.verify(hashed, password)
        except (VerifyMismatchError, VerificationError, InvalidHashError):
            return False

    def verify_against_decoy(self, password: str) -> None:
        """Spend the effort of a real verification so unknown emails cost the same time."""
        self.verify(password, self._decoy_hash)
