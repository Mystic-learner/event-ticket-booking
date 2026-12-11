import pytest
from sqlalchemy.orm import Session

from app.core.errors import InvalidCredentialsError
from app.core.security import PasswordHasher
from app.repositories.user_repository import UserRepository
from app.services.auth_service import AuthService
from tests.support.api import PASSWORD


class CountingHasher(PasswordHasher):
    """Hasher that records how many password verifications were performed."""

    def __init__(self) -> None:
        super().__init__()
        self.verify_calls = 0

    def verify(self, password: str, hashed: str) -> bool:
        self.verify_calls += 1
        return super().verify(password, hashed)


def test_an_unknown_email_still_costs_one_password_verification(db_session: Session):
    hasher = CountingHasher()
    service = AuthService(UserRepository(db_session), hasher)

    with pytest.raises(InvalidCredentialsError):
        service.authenticate("nobody@example.com", PASSWORD)

    assert hasher.verify_calls == 1
