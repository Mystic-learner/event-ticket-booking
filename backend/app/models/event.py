"""Event model."""

from datetime import datetime
from decimal import Decimal

from sqlalchemy import CheckConstraint, Index, Numeric, String
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base
from app.core.utc_datetime import UtcDateTime

CODE_MAX_LENGTH = 32
NAME_MAX_LENGTH = 200
VENUE_MAX_LENGTH = 200
CATEGORY_MAX_LENGTH = 50
MAX_SEATS = 1_000_000


class Event(Base):
    """A ticketed event."""

    __tablename__ = "events"
    __table_args__ = (
        CheckConstraint("seats_available >= 0", name="seats_non_negative"),
        CheckConstraint("price >= 0", name="price_non_negative"),
        Index("ix_events_starts_at", "starts_at"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    code: Mapped[str] = mapped_column(String(CODE_MAX_LENGTH), unique=True)
    name: Mapped[str] = mapped_column(String(NAME_MAX_LENGTH))
    venue: Mapped[str] = mapped_column(String(VENUE_MAX_LENGTH))
    category: Mapped[str] = mapped_column(String(CATEGORY_MAX_LENGTH))
    starts_at: Mapped[datetime] = mapped_column(UtcDateTime())
    price: Mapped[Decimal] = mapped_column(Numeric(10, 2))
    seats_available: Mapped[int]
