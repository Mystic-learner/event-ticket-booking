"""Password hashing."""


class PasswordHasher:
    """Hashes and verifies passwords with Argon2id."""

    def hash(self, password: str) -> str:
        """Return a salted Argon2 hash of the password."""
        raise NotImplementedError

    def verify(self, password: str, hashed: str) -> bool:
        """Return True when the password matches the hash."""
        raise NotImplementedError
