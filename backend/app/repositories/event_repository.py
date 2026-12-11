"""Persistence of events."""

from sqlalchemy.orm import Session

from app.models.event import Event


class EventRepository:
    """Database access for events and nothing else."""

    def __init__(self, session: Session) -> None:
        self._session = session

    def add(self, event: Event) -> Event:
        """Persist a new event and return it with its generated id."""
        raise NotImplementedError

    def get_by_id(self, event_id: int) -> Event | None:
        """Find an event by primary key."""
        raise NotImplementedError

    def get_by_code(self, code: str) -> Event | None:
        """Find an event by its (uppercase) event code."""
        raise NotImplementedError
