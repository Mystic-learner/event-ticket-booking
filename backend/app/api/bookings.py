"""Booking endpoints."""

from http import HTTPStatus

from fastapi import APIRouter

from app.api.deps import BookingServiceDep, CurrentUserDep, SessionDep
from app.models.booking import Booking
from app.schemas.bookings import BookEventRequest, BookingResponse

router = APIRouter(tags=["bookings"])


@router.post(
    "/api/events/{event_id}/book",
    status_code=HTTPStatus.CREATED,
    response_model=BookingResponse,
)
def book_event(
    event_id: int,
    payload: BookEventRequest,
    user: CurrentUserDep,
    service: BookingServiceDep,
    session: SessionDep,
) -> Booking:
    """Book tickets for the signed-in user."""
    booking = service.book(user.id, event_id, payload.tickets)
    session.commit()
    return booking
