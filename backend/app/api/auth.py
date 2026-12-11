"""Authentication endpoints."""

from http import HTTPStatus

from fastapi import APIRouter

from app.api.deps import AuthServiceDep, CurrentUserDep, SessionDep, TokenServiceDep
from app.models.user import User
from app.schemas.auth import BEARER, LoginRequest, RegisterRequest, TokenResponse, UserResponse

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/register", status_code=HTTPStatus.CREATED, response_model=UserResponse)
def register(payload: RegisterRequest, service: AuthServiceDep, session: SessionDep) -> User:
    """Create a regular user account."""
    user = service.register(payload.name, payload.email, payload.password)
    session.commit()
    return user


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, service: AuthServiceDep, tokens: TokenServiceDep) -> TokenResponse:
    """Exchange credentials for an access token."""
    user = service.authenticate(payload.email, payload.password)
    return TokenResponse(
        access_token=tokens.issue(user.id),
        token_type=BEARER,
        user=UserResponse.model_validate(user),
    )


@router.get("/me", response_model=UserResponse)
def me(user: CurrentUserDep) -> User:
    """Return the account the Bearer token belongs to."""
    return user
