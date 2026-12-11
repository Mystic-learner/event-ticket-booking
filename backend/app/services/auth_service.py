"""Account registration and authentication rules."""

from app.core.errors import InvalidCredentialsError
from app.core.security import PasswordHasher
from app.models.user import Role, User
from app.repositories.user_repository import UserRepository


class AuthService:
    """Business rules for accounts, free of any web framework."""

    def __init__(self, users: UserRepository, hasher: PasswordHasher) -> None:
        self._users = users
        self._hasher = hasher

    def register(self, name: str, email: str, password: str) -> User:
        """Create a regular user account; the role is never caller-controlled."""
        return self._create_account(name, email, password, Role.USER)

    def create_admin(self, name: str, email: str, password: str) -> User:
        """Create an administrator account; only trusted tooling calls this."""
        return self._create_account(name, email, password, Role.ADMIN)

    def authenticate(self, email: str, password: str) -> User:
        """Return the user whose credentials match or raise InvalidCredentialsError."""
        user = self._users.get_by_email(email.strip().lower())
        if user is None:
            self._hasher.verify_against_decoy(password)
            raise InvalidCredentialsError()
        if not self._hasher.verify(password, user.password_hash):
            raise InvalidCredentialsError()
        return user

    def _create_account(self, name: str, email: str, password: str, role: Role) -> User:
        """Normalise the input, hash the password and persist the account."""
        user = User(
            name=name.strip(),
            email=email.strip().lower(),
            password_hash=self._hasher.hash(password),
            role=role.value,
        )
        return self._users.add(user)
