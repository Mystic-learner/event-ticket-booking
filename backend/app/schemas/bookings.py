"""Request and response bodies for the booking endpoints."""

from pydantic import AwareDatetime, BaseModel, ConfigDict

from app.schemas.events import PriceNumber


class BookEventRequest(BaseModel):
    """Payload for booking tickets."""

    tickets: int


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
