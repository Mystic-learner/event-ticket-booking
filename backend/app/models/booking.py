"""Booking model."""

from datetime import datetime
from decimal import Decimal
from enum import StrEnum

from sqlalchemy import CheckConstraint, ForeignKey, Numeric, String
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base
from app.core.utc_datetime import UtcDateTime


class BookingStatus(StrEnum):
    """Lifecycle of a booking."""

    CONFIRMED = "confirmed"
    CANCELLED = "cancelled"


class Booking(Base):
    """Tickets one user holds for one event."""

    __tablename__ = "bookings"
    __table_args__ = (CheckConstraint("tickets >= 1", name="tickets_positive"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", name="fk_bookings_user_id_users"), index=True
    )
    event_id: Mapped[int] = mapped_column(
        ForeignKey("events.id", name="fk_bookings_event_id_events"), index=True
    )
    tickets: Mapped[int]
    unit_price: Mapped[Decimal] = mapped_column(Numeric(10, 2))
    total_price: Mapped[Decimal] = mapped_column(Numeric(16, 2))
    booked_at: Mapped[datetime] = mapped_column(UtcDateTime())
    status: Mapped[str] = mapped_column(String(20))
