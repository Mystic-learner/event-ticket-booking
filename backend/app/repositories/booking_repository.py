"""Persistence of bookings."""

from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.models.booking import Booking, BookingStatus
from app.models.event import Event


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

    def list_for_user(self, user_id: int) -> list[tuple[Booking, Event]]:
        """Return a user's bookings with their events, newest first."""
        statement = (
            select(Booking, Event)
            .join(Event, Booking.event_id == Event.id)
            .where(Booking.user_id == user_id)
            .order_by(Booking.booked_at.desc(), Booking.id.desc())
        )
        return [(row.Booking, row.Event) for row in self._session.execute(statement)]
