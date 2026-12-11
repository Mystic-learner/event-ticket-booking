"""Persistence of user accounts."""

from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.errors import DuplicateEmailError
from app.models.user import User


class UserRepository:
    """Database access for users and nothing else."""

    def __init__(self, session: Session) -> None:
        self._session = session

    def add(self, user: User) -> User:
        """Persist a new user; raise DuplicateEmailError if the email is already taken."""
        self._session.add(user)
        try:
            self._session.flush()
        except IntegrityError as error:
            self._session.rollback()
            raise DuplicateEmailError() from error
        return user

    def get_by_id(self, user_id: int) -> User | None:
        """Find a user by primary key."""
        return self._session.get(User, user_id)

    def get_by_email(self, email: str) -> User | None:
        """Find a user by email, ignoring case."""
        statement = select(User).where(func.lower(User.email) == email.lower())
        return self._session.scalars(statement).first()
