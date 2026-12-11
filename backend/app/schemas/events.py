"""Request and response bodies for the event endpoints."""

from datetime import datetime
from decimal import Decimal
from typing import Annotated

from pydantic import BaseModel, BeforeValidator, ConfigDict

PriceNumber = Annotated[float, BeforeValidator(float)]


class CreateEventRequest(BaseModel):
    """Payload for creating an event."""

    code: str
    name: str
    venue: str
    category: str
    starts_at: datetime
    price: Decimal
    seats_available: int


class EventResponse(BaseModel):
    """Public view of an event."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    code: str
    name: str
    venue: str
    category: str
    starts_at: datetime
    price: PriceNumber
    seats_available: int
