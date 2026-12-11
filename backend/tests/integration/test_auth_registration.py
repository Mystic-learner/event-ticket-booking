from sqlalchemy.orm import Session

from app.core.security import PasswordHasher
from app.models import Role
from app.repositories.user_repository import UserRepository
from app.services.auth_service import AuthService

PASSWORD = "s3cret-pass-phrase"


def build_service(session: Session, hasher: PasswordHasher) -> AuthService:
    return AuthService(UserRepository(session), hasher)


def test_register_stores_a_hashed_password_and_the_user_role(db_session: Session):
    hasher = PasswordHasher()

    user = build_service(db_session, hasher).register("Asha", "asha@example.com", PASSWORD)

    assert user.id is not None
    assert user.role == Role.USER
    assert user.password_hash != PASSWORD
    assert hasher.verify(PASSWORD, user.password_hash)


def test_register_trims_the_name_and_lowercases_the_email(db_session: Session):
    service = build_service(db_session, PasswordHasher())

    user = service.register("  Asha Rao ", "  Asha@Example.COM ", PASSWORD)

    assert user.name == "Asha Rao"
    assert user.email == "asha@example.com"
