"""Domain errors carrying the code and HTTP status of the uniform error body."""

from http import HTTPStatus


class AppError(Exception):
    """Base class for every error the API reports with the uniform error body."""

    code: str = "INTERNAL_ERROR"
    status_code: int = HTTPStatus.INTERNAL_SERVER_ERROR
    default_message: str = "Unexpected error"

    def __init__(self, message: str | None = None) -> None:
        self.message = message or self.default_message
        super().__init__(self.message)


class UnauthenticatedError(AppError):
    """The request carries no valid credentials."""

    code = "UNAUTHENTICATED"
    status_code = HTTPStatus.UNAUTHORIZED
    default_message = "Authentication required"


class DuplicateEmailError(AppError):
    """An account with this email address already exists."""

    code = "DUPLICATE_EMAIL"
    status_code = HTTPStatus.CONFLICT
    default_message = "An account with this email already exists"


class InvalidCredentialsError(AppError):
    """The email or password is wrong; deliberately never says which."""

    code = "INVALID_CREDENTIALS"
    status_code = HTTPStatus.UNAUTHORIZED
    default_message = "Invalid email or password"


class ForbiddenError(AppError):
    """The caller is authenticated but not allowed to do this."""

    code = "FORBIDDEN"
    status_code = HTTPStatus.FORBIDDEN
    default_message = "You do not have permission to perform this action"


class DuplicateEventCodeError(AppError):
    """Another event already uses this event code."""

    code = "DUPLICATE_EVENT_CODE"
    status_code = HTTPStatus.CONFLICT
    default_message = "An event with this code already exists"


class EventNotFoundError(AppError):
    """No event exists with the requested id."""

    code = "EVENT_NOT_FOUND"
    status_code = HTTPStatus.NOT_FOUND
    default_message = "Event not found"


class InvalidSearchError(AppError):
    """The search criteria contradict each other."""

    code = "INVALID_SEARCH"
    status_code = HTTPStatus.UNPROCESSABLE_ENTITY
    default_message = "The search criteria are not valid"


class SeatLimitExceededError(AppError):
    """Adding these seats would take the event over the per-event limit."""

    code = "SEAT_LIMIT_EXCEEDED"
    status_code = HTTPStatus.CONFLICT
    default_message = "Adding these seats would exceed the maximum seats per event"


class EventAlreadyStartedError(AppError):
    """The event has started, so it can no longer be booked."""

    code = "EVENT_ALREADY_STARTED"
    status_code = HTTPStatus.CONFLICT
    default_message = "This event has already started"


class NotEnoughSeatsError(AppError):
    """Fewer seats remain than were requested."""

    code = "NOT_ENOUGH_SEATS"
    status_code = HTTPStatus.CONFLICT
    default_message = "Not enough seats are available"


class EventHasBookingsError(AppError):
    """The event has bookings, so it cannot be deleted."""

    code = "EVENT_HAS_BOOKINGS"
    status_code = HTTPStatus.CONFLICT
    default_message = "This event has bookings and cannot be deleted"


class BookingNotFoundError(AppError):
    """No booking exists with the requested id."""

    code = "BOOKING_NOT_FOUND"
    status_code = HTTPStatus.NOT_FOUND
    default_message = "Booking not found"


class CancellationClosedError(AppError):
    """The event has started, so the booking can no longer be cancelled."""

    code = "CANCELLATION_CLOSED"
    status_code = HTTPStatus.CONFLICT
    default_message = "Bookings cannot be cancelled once the event has started"


class BookingAlreadyCancelledError(AppError):
    """The booking was cancelled before."""

    code = "BOOKING_ALREADY_CANCELLED"
    status_code = HTTPStatus.CONFLICT
    default_message = "This booking is already cancelled"
