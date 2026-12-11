"""Event search endpoint."""

from decimal import Decimal
from typing import Annotated

from fastapi import APIRouter
from pydantic import AwareDatetime, Field, StringConstraints

from app.api.deps import CurrentUserDep, EventServiceDep
from app.models.event import CATEGORY_MAX_LENGTH, NAME_MAX_LENGTH, VENUE_MAX_LENGTH, Event
from app.repositories.event_filter import EventFilter
from app.schemas.events import EventResponse

router = APIRouter(prefix="/api/events", tags=["events"])

NameText = Annotated[str, StringConstraints(max_length=NAME_MAX_LENGTH)]
VenueText = Annotated[str, StringConstraints(max_length=VENUE_MAX_LENGTH)]
CategoryText = Annotated[str, StringConstraints(max_length=CATEGORY_MAX_LENGTH)]
SearchPrice = Annotated[Decimal, Field(ge=0, max_digits=10, decimal_places=2)]


@router.get("/search", response_model=list[EventResponse])
def search_events(
    _: CurrentUserDep,
    service: EventServiceDep,
    name: NameText | None = None,
    venue: VenueText | None = None,
    category: CategoryText | None = None,
    date_from: AwareDatetime | None = None,
    date_to: AwareDatetime | None = None,
    min_price: SearchPrice | None = None,
    max_price: SearchPrice | None = None,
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
