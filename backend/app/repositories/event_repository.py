"""Persistence of events."""

from datetime import datetime

from sqlalchemy import select, update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.errors import DuplicateEventCodeError, EventHasBookingsError
from app.models.booking import Booking
from app.models.event import MAX_SEATS, Event
from app.repositories.event_filter import EventFilter, apply_filters


class EventRepository:
    """Database access for events and nothing else."""

    def __init__(self, session: Session) -> None:
        self._session = session

    def add(self, event: Event) -> Event:
        """Persist a new event; raise DuplicateEventCodeError if the code is taken."""
        self._session.add(event)
        return self._flush(event)

    def save(self, event: Event) -> Event:
        """Flush changes to an existing event; raise DuplicateEventCodeError on a clash."""
        return self._flush(event)

    def get_by_id(self, event_id: int) -> Event | None:
        """Find an event by primary key."""
        return self._session.get(Event, event_id)

    def get_by_code(self, code: str) -> Event | None:
        """Find an event by its (uppercase) event code."""
        return self._session.scalars(select(Event).where(Event.code == code)).first()

    def list_upcoming(self, now: datetime) -> list[Event]:
        """Return events that start after now, soonest first."""
        statement = select(Event).where(Event.starts_at > now).order_by(Event.starts_at, Event.id)
        return list(self._session.scalars(statement))

    def search(self, now: datetime, filters: EventFilter) -> list[Event]:
        """Return upcoming events matching every supplied filter, soonest first."""
        statement = select(Event).where(Event.starts_at > now)
        statement = apply_filters(statement, filters)
        return list(self._session.scalars(statement.order_by(Event.starts_at, Event.id)))

    def add_seats(self, event: Event, seats: int) -> bool:
        """Add seats with one UPDATE; return False if the per-event limit would be exceeded.

        The arithmetic and the limit check both happen inside the UPDATE, so concurrent
        additions cannot overwrite each other or slip past the limit.
        """
        statement = (
            update(Event)
            .where(Event.id == event.id, Event.seats_available + seats <= MAX_SEATS)
            .values(seats_available=Event.seats_available + seats)
            .execution_options(synchronize_session=False)
        )
        if self._session.execute(statement).rowcount == 0:
            return False
        self._session.refresh(event)
        return True

    def delete(self, event: Event) -> None:
        """Remove an event; raise EventHasBookingsError if anyone has booked it."""
        booked = select(Booking.id).where(Booking.event_id == event.id).limit(1)
        if self._session.scalar(booked) is not None:
            raise EventHasBookingsError()
        self._session.delete(event)
        self._session.flush()

    def _flush(self, event: Event) -> Event:
        """Write pending changes, translating a unique-code violation to a domain error."""
        try:
            self._session.flush()
        except IntegrityError as error:
            self._session.rollback()
            raise DuplicateEventCodeError() from error
        return event

    def reserve_seats(self, event: Event, tickets: int) -> bool:
        """Take seats with one UPDATE; return False if there are not enough.

        The check and the subtraction happen in the same statement, so concurrent
        bookings cannot oversell.
        """
        statement = (
            update(Event)
            .where(Event.id == event.id, Event.seats_available >= tickets)
            .values(seats_available=Event.seats_available - tickets)
            .execution_options(synchronize_session=False)
        )
        if self._session.execute(statement).rowcount == 0:
            return False
        self._session.refresh(event)
        return True

    def release_seats(self, event: Event, tickets: int) -> None:
        """Give seats back with one UPDATE so concurrent changes are not lost."""
        statement = (
            update(Event)
            .where(Event.id == event.id)
            .values(seats_available=Event.seats_available + tickets)
            .execution_options(synchronize_session=False)
        )
        self._session.execute(statement)
        self._session.refresh(event)
