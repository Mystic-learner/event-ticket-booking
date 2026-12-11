"""Authentication endpoints."""

from http import HTTPStatus

from fastapi import APIRouter

from app.api.deps import AuthServiceDep, SessionDep
from app.models.user import User
from app.schemas.auth import RegisterRequest, UserResponse

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/register", status_code=HTTPStatus.CREATED, response_model=UserResponse)
def register(payload: RegisterRequest, service: AuthServiceDep, session: SessionDep) -> User:
    """Create a regular user account."""
    user = service.register(payload.name, payload.email, payload.password)
    session.commit()
    return user
