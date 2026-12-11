"""Request and response bodies for the event endpoints."""

from decimal import Decimal
from typing import Annotated

from pydantic import (
    AwareDatetime,
    BaseModel,
    BeforeValidator,
    ConfigDict,
    Field,
    StringConstraints,
)

from app.models.event import (
    CATEGORY_MAX_LENGTH,
    CODE_MAX_LENGTH,
    MAX_SEATS,
    NAME_MAX_LENGTH,
    VENUE_MAX_LENGTH,
)

PriceNumber = Annotated[float, BeforeValidator(float)]
EventCode = Annotated[
    str,
    StringConstraints(
        strip_whitespace=True,
        min_length=1,
        max_length=CODE_MAX_LENGTH,
        pattern=r"^[A-Za-z0-9_-]+$",
    ),
]
EventName = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=NAME_MAX_LENGTH)
]
EventVenue = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=VENUE_MAX_LENGTH)
]
EventCategory = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=CATEGORY_MAX_LENGTH)
]


class EventFields(BaseModel):
    """The editable details of an event; unknown fields are rejected."""

    model_config = ConfigDict(extra="forbid")

    code: EventCode
    name: EventName
    venue: EventVenue
    category: EventCategory
    starts_at: AwareDatetime
    price: Decimal = Field(ge=0, max_digits=10, decimal_places=2)


class CreateEventRequest(EventFields):
    """Payload for creating an event: the details plus the opening seat count."""

    seats_available: int = Field(strict=True, ge=0, le=MAX_SEATS)


class EventResponse(BaseModel):
    """Public view of an event."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    code: str
    name: str
    venue: str
    category: str
    starts_at: AwareDatetime
    price: PriceNumber
    seats_available: int


class UpdateEventRequest(EventFields):
    """Payload for replacing the details of an event; the seat count cannot be sent."""


class AddSeatsRequest(BaseModel):
    """Payload for adding seats to an event."""

    model_config = ConfigDict(extra="forbid")

    seats: int = Field(strict=True, ge=1, le=MAX_SEATS)
