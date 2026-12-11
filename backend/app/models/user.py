"""User account model."""

from enum import StrEnum

from sqlalchemy import CheckConstraint, Index, String, func
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base

NAME_MAX_LENGTH = 100
EMAIL_MAX_LENGTH = 254
PASSWORD_HASH_MAX_LENGTH = 255
ROLE_MAX_LENGTH = 10


class Role(StrEnum):
    """Access level of a user account."""

    USER = "user"
    ADMIN = "admin"


class User(Base):
    """A registered account."""

    __tablename__ = "users"
    __table_args__ = (CheckConstraint("role IN ('user', 'admin')", name="role_valid"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(NAME_MAX_LENGTH))
    email: Mapped[str] = mapped_column(String(EMAIL_MAX_LENGTH))
    password_hash: Mapped[str] = mapped_column(String(PASSWORD_HASH_MAX_LENGTH))
    role: Mapped[str] = mapped_column(String(ROLE_MAX_LENGTH), default=Role.USER.value)


# The database itself guarantees case-insensitive email uniqueness.
Index("uq_users_email_lower", func.lower(User.__table__.c.email), unique=True)
