"""Booking endpoints."""

from http import HTTPStatus

from fastapi import APIRouter

from app.api.deps import BookingServiceDep, CurrentUserDep, SessionDep
from app.models.booking import Booking
from app.schemas.bookings import BookEventRequest, BookingResponse, MyBookingResponse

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


@router.post("/api/bookings/{booking_id}/cancel", response_model=BookingResponse)
def cancel_booking(
    booking_id: int, user: CurrentUserDep, service: BookingServiceDep, session: SessionDep
) -> Booking:
    """Cancel one of the signed-in user's bookings."""
    booking = service.cancel(user.id, booking_id)
    session.commit()
    return booking


@router.get("/api/bookings/me", response_model=list[MyBookingResponse])
def my_bookings(user: CurrentUserDep, service: BookingServiceDep) -> list[MyBookingResponse]:
    """List the signed-in user's bookings, newest first."""
    return [
        MyBookingResponse(
            **BookingResponse.model_validate(item.booking).model_dump(),
            event_name=item.event.name,
            venue=item.event.venue,
            starts_at=item.event.starts_at,
            can_cancel=item.can_cancel,
        )
        for item in service.list_mine(user.id)
    ]
