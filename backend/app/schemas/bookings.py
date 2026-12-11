"""Request and response bodies for the booking endpoints."""

from pydantic import AwareDatetime, BaseModel, ConfigDict, Field

from app.models.event import MAX_SEATS
from app.schemas.events import PriceNumber


class BookEventRequest(BaseModel):
    """Payload for booking tickets."""

    model_config = ConfigDict(extra="forbid")

    tickets: int = Field(strict=True, ge=1, le=MAX_SEATS)


class BookingResponse(BaseModel):
    """Public view of a booking."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    event_id: int
    tickets: int
    unit_price: PriceNumber
    total_price: PriceNumber
    booked_at: AwareDatetime
    status: str


class MyBookingResponse(BookingResponse):
    """A booking in the owner's list, with the event it is for."""

    event_name: str
    venue: str
    starts_at: AwareDatetime
    can_cancel: bool
