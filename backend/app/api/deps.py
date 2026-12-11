"""Request-scoped dependencies shared by the routers."""

from collections.abc import Iterator
from typing import Annotated

from fastapi import Depends, Request
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.errors import ForbiddenError, UnauthenticatedError
from app.core.tokens import TokenService
from app.models.user import Role, User
from app.repositories.booking_repository import BookingRepository
from app.repositories.event_repository import EventRepository
from app.repositories.user_repository import UserRepository
from app.services.auth_service import AuthService
from app.services.booking_service import BookingService
from app.services.event_service import EventService


def get_session(request: Request) -> Iterator[Session]:
    """Open a session for the request; closing it rolls back anything uncommitted."""
    with request.app.state.session_factory() as session:
        yield session


SessionDep = Annotated[Session, Depends(get_session)]


def get_auth_service(request: Request, session: SessionDep) -> AuthService:
    """Build the auth service on the request's session."""
    return AuthService(UserRepository(session), request.app.state.password_hasher)


AuthServiceDep = Annotated[AuthService, Depends(get_auth_service)]


def get_token_service(request: Request) -> TokenService:
    """Return the application's token service."""
    return request.app.state.token_service


TokenServiceDep = Annotated[TokenService, Depends(get_token_service)]

bearer_scheme = HTTPBearer(auto_error=False)
BearerDep = Annotated[HTTPAuthorizationCredentials | None, Depends(bearer_scheme)]


def get_current_user(credentials: BearerDep, tokens: TokenServiceDep, session: SessionDep) -> User:
    """Resolve the user a Bearer token belongs to."""
    if credentials is None:
        raise UnauthenticatedError()
    claims = tokens.decode(credentials.credentials)
    user = UserRepository(session).get_by_id(claims.user_id)
    if user is None:
        raise UnauthenticatedError()
    return user


CurrentUserDep = Annotated[User, Depends(get_current_user)]


def require_admin(user: CurrentUserDep) -> User:
    """Return the authenticated user if they are an admin, otherwise raise ForbiddenError."""
    if user.role != Role.ADMIN.value:
        raise ForbiddenError()
    return user


AdminDep = Annotated[User, Depends(require_admin)]


def get_event_service(request: Request, session: SessionDep) -> EventService:
    """Build the event service on the request's session and the application clock."""
    return EventService(EventRepository(session), request.app.state.clock)


EventServiceDep = Annotated[EventService, Depends(get_event_service)]


def get_booking_service(request: Request, session: SessionDep) -> BookingService:
    """Build the booking service on the request's session and the application clock."""
    return BookingService(
        BookingRepository(session), EventRepository(session), request.app.state.clock
    )


BookingServiceDep = Annotated[BookingService, Depends(get_booking_service)]
