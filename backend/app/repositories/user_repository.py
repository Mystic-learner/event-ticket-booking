"""Persistence of user accounts."""

from sqlalchemy.orm import Session

from app.models.user import User


class UserRepository:
    """Database access for users and nothing else."""

    def __init__(self, session: Session) -> None:
        self._session = session

    def add(self, user: User) -> User:
        """Persist a new user and return it with its generated id."""
        raise NotImplementedError

    def get_by_email(self, email: str) -> User | None:
        """Find a user by email, ignoring case."""
        raise NotImplementedError
