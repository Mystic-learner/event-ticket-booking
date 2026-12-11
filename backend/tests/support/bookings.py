"""Builders for bookings used by the tests."""

from sqlalchemy.orm import Session

from app.models import Role, User


def add_user(session: Session, email: str = "buyer@example.com") -> int:
    """Insert a regular user and return its id."""
    user = User(name="Buyer", email=email, password_hash="not-a-real-hash", role=Role.USER.value)
    session.add(user)
    session.commit()
    return user.id
