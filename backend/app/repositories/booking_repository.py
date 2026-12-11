"""Persistence of bookings."""

from sqlalchemy.orm import Session

from app.models.booking import Booking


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
        """Cancel a booking; return False if it was not confirmed."""
        raise NotImplementedError
