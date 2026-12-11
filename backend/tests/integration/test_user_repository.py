import pytest
from sqlalchemy.orm import Session

from app.core.errors import DuplicateEmailError
from app.models import Role, User
from app.repositories.user_repository import UserRepository


def make_user(email: str) -> User:
    return User(name="Asha", email=email, password_hash="hash", role=Role.USER.value)


def test_added_user_gets_an_id_and_is_found_by_email_ignoring_case(db_session: Session):
    repository = UserRepository(db_session)

    added = repository.add(make_user("asha@example.com"))
    found = repository.get_by_email("ASHA@Example.com")

    assert added.id is not None
    assert found is not None
    assert found.id == added.id


def test_unknown_email_is_not_found(db_session: Session):
    assert UserRepository(db_session).get_by_email("nobody@example.com") is None


def test_a_second_user_whose_email_differs_only_by_case_is_rejected(db_session: Session):
    repository = UserRepository(db_session)
    repository.add(make_user("asha@example.com"))
    db_session.commit()

    with pytest.raises(DuplicateEmailError):
        repository.add(make_user("ASHA@example.com"))

    assert repository.get_by_email("asha@example.com") is not None
