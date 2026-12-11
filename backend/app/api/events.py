"""Event endpoints."""

from http import HTTPStatus

from fastapi import APIRouter

from app.api.deps import AdminDep, CurrentUserDep, EventServiceDep, SessionDep
from app.models.event import Event
from app.schemas.events import (
    AddSeatsRequest,
    CreateEventRequest,
    EventResponse,
    UpdateEventRequest,
)
from app.services.event_service import EventDetails

router = APIRouter(prefix="/api/events", tags=["events"])


@router.post("", status_code=HTTPStatus.CREATED, response_model=EventResponse)
def create_event(
    payload: CreateEventRequest, _: AdminDep, service: EventServiceDep, session: SessionDep
) -> Event:
    """Add a new event (admin only)."""
    fields = payload.model_dump()
    seats_available = fields.pop("seats_available")
    event = service.create(EventDetails(**fields), seats_available)
    session.commit()
    return event


@router.get("", response_model=list[EventResponse])
def list_events(_: CurrentUserDep, service: EventServiceDep) -> list[Event]:
    """List upcoming events, soonest first."""
    return service.list_upcoming()


@router.put("/{event_id}", response_model=EventResponse)
def update_event(
    event_id: int,
    payload: UpdateEventRequest,
    _: AdminDep,
    service: EventServiceDep,
    session: SessionDep,
) -> Event:
    """Replace the details of an event (admin only)."""
    event = service.update(event_id, EventDetails(**payload.model_dump()))
    session.commit()
    return event


@router.delete("/{event_id}", status_code=HTTPStatus.NO_CONTENT)
def delete_event(event_id: int, _: AdminDep, service: EventServiceDep, session: SessionDep) -> None:
    """Delete an event (admin only)."""
    service.delete(event_id)
    session.commit()


@router.post("/{event_id}/add-seats", response_model=EventResponse)
def add_seats(
    event_id: int,
    payload: AddSeatsRequest,
    _: AdminDep,
    service: EventServiceDep,
    session: SessionDep,
) -> Event:
    """Add seats to an event (admin only)."""
    event = service.add_seats(event_id, payload.seats)
    session.commit()
    return event
