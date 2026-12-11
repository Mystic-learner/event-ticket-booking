"""Request and response bodies for the authentication endpoints."""

from pydantic import BaseModel, ConfigDict


class RegisterRequest(BaseModel):
    """Payload for creating an account; unknown fields such as a role are rejected."""

    model_config = ConfigDict(extra="forbid")

    name: str
    email: str
    password: str


class UserResponse(BaseModel):
    """Public view of a user account."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: str
    role: str
