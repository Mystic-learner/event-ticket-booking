"""Event search endpoint."""

from datetime import datetime
from decimal import Decimal

from fastapi import APIRouter

from app.api.deps import CurrentUserDep, EventServiceDep
from app.models.event import Event
from app.repositories.event_filter import EventFilter
from app.schemas.events import EventResponse

router = APIRouter(prefix="/api/events", tags=["events"])


@router.get("/search", response_model=list[EventResponse])
def search_events(
    _: CurrentUserDep,
    service: EventServiceDep,
    name: str | None = None,
    venue: str | None = None,
    category: str | None = None,
    date_from: datetime | None = None,
    date_to: datetime | None = None,
    min_price: Decimal | None = None,
    max_price: Decimal | None = None,
) -> list[Event]:
    """Search upcoming events; every supplied filter must match."""
    filters = EventFilter(
        name=name,
        venue=venue,
        category=category,
        date_from=date_from,
        date_to=date_to,
        min_price=min_price,
        max_price=max_price,
    )
    return service.search(filters)
