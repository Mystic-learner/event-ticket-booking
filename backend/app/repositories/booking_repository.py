"""Persistence of bookings."""

from sqlalchemy import update
from sqlalchemy.orm import Session

from app.models.booking import Booking, BookingStatus


class BookingRepository:
    """Database access for bookings and nothing else."""

    def __init__(self, session: Session) -> None:
        self._session = session

    def add(self, booking: Booking) -> Booking:
        """Persist a new booking and return it with its generated id."""
        self._session.add(booking)
        self._session.flush()
        return booking

    def get_by_id(self, booking_id: int) -> Booking | None:
        """Find a booking by primary key."""
        return self._session.get(Booking, booking_id)

    def mark_cancelled(self, booking: Booking) -> bool:
        """Cancel with one conditional UPDATE; return False if it was not confirmed."""
        statement = (
            update(Booking)
            .where(Booking.id == booking.id, Booking.status == BookingStatus.CONFIRMED.value)
            .values(status=BookingStatus.CANCELLED.value)
            .execution_options(synchronize_session=False)
        )
        if self._session.execute(statement).rowcount == 0:
            return False
        self._session.refresh(booking)
        return True
