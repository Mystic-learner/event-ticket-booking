"""Application settings read from the environment."""

from typing import Annotated

from pydantic import field_validator
from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict

DEFAULT_JWT_SECRET = "development-only-secret-change-me-before-deploying"
DEFAULT_DATABASE_URL = "postgresql+psycopg://ticketing:ticketing@localhost:5432/ticketing"
DEFAULT_TOKEN_LIFETIME_MINUTES = 60
DEFAULT_CORS_ORIGIN = "http://localhost:5173"


class Settings(BaseSettings):
    """Runtime configuration loaded from environment variables."""

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    env: str = "development"
    database_url: str = DEFAULT_DATABASE_URL
    jwt_secret: str = DEFAULT_JWT_SECRET
    access_token_expire_minutes: int = DEFAULT_TOKEN_LIFETIME_MINUTES
    cors_origins: Annotated[list[str], NoDecode] = [DEFAULT_CORS_ORIGIN]

    @field_validator("cors_origins", mode="before")
    @classmethod
    def split_comma_separated_origins(cls, value: object) -> object:
        """Accept CORS_ORIGINS as a comma-separated string."""
        if isinstance(value, str):
            return [origin.strip() for origin in value.split(",") if origin.strip()]
        return value
