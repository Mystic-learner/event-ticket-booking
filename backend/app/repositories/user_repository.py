"""Persistence of user accounts."""

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.user import User


class UserRepository:
    """Database access for users and nothing else."""

    def __init__(self, session: Session) -> None:
        self._session = session

    def add(self, user: User) -> User:
        """Persist a new user and return it with its generated id."""
        self._session.add(user)
        self._session.flush()
        return user

    def get_by_email(self, email: str) -> User | None:
        """Find a user by email, ignoring case."""
        statement = select(User).where(func.lower(User.email) == email.lower())
        return self._session.scalars(statement).first()
