"""Request-scoped dependencies shared by the routers."""

from collections.abc import Iterator
from typing import Annotated

from fastapi import Depends, Request
from sqlalchemy.orm import Session

from app.repositories.user_repository import UserRepository
from app.services.auth_service import AuthService


def get_session(request: Request) -> Iterator[Session]:
    """Open a session for the request; closing it rolls back anything uncommitted."""
    with request.app.state.session_factory() as session:
        yield session


SessionDep = Annotated[Session, Depends(get_session)]


def get_auth_service(request: Request, session: SessionDep) -> AuthService:
    """Build the auth service on the request's session."""
    return AuthService(UserRepository(session), request.app.state.password_hasher)


AuthServiceDep = Annotated[AuthService, Depends(get_auth_service)]
