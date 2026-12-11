"""Request and response bodies for the authentication endpoints."""

from typing import Annotated

from pydantic import BaseModel, ConfigDict, EmailStr, Field, StringConstraints

from app.models.user import EMAIL_MAX_LENGTH, NAME_MAX_LENGTH

PASSWORD_MIN_LENGTH = 8
PASSWORD_MAX_LENGTH = 128
BEARER = "bearer"

TrimmedName = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=NAME_MAX_LENGTH)
]


class RegisterRequest(BaseModel):
    """Payload for creating an account; unknown fields such as a role are rejected."""

    model_config = ConfigDict(extra="forbid")

    name: TrimmedName
    email: EmailStr
    password: str = Field(min_length=PASSWORD_MIN_LENGTH, max_length=PASSWORD_MAX_LENGTH)


class LoginRequest(BaseModel):
    """Credentials submitted to obtain an access token."""

    email: str = Field(min_length=1, max_length=EMAIL_MAX_LENGTH)
    password: str = Field(min_length=1, max_length=PASSWORD_MAX_LENGTH)


class UserResponse(BaseModel):
    """Public view of a user account."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: str
    role: str


class TokenResponse(BaseModel):
    """Access token together with the account it belongs to."""

    access_token: str
    token_type: str
    user: UserResponse
