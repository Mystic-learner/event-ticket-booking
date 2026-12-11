"""FastAPI application factory."""

from datetime import timedelta

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.engine import Engine
from sqlalchemy.orm import sessionmaker

from app.api.auth import router as auth_router
from app.api.bookings import router as bookings_router
from app.api.errors import register_exception_handlers
from app.api.event_search import router as event_search_router
from app.api.events import router as events_router
from app.api.health import router as health_router
from app.core.clock import Clock, SystemClock
from app.core.database import make_engine
from app.core.security import PasswordHasher
from app.core.settings import Settings
from app.core.tokens import TokenService


def create_app(
    settings: Settings | None = None,
    engine: Engine | None = None,
    clock: Clock | None = None,
) -> FastAPI:
    """Build the application; collaborators can be injected so tests control them."""
    settings = settings if settings is not None else Settings()
    clock = clock if clock is not None else SystemClock()
    app = FastAPI(title="Event Ticket Booking")
    app.state.settings = settings
    app.state.clock = clock
    app.state.session_factory = sessionmaker(
        engine if engine is not None else make_engine(settings.database_url),
        expire_on_commit=False,
    )
    app.state.password_hasher = PasswordHasher()
    app.state.token_service = TokenService(
        secret=settings.jwt_secret,
        ttl=timedelta(minutes=settings.access_token_expire_minutes),
        clock=clock,
    )
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allow_headers=["Authorization", "Content-Type"],
    )
    register_exception_handlers(app)
    app.include_router(health_router)
    app.include_router(auth_router)
    app.include_router(events_router)
    app.include_router(event_search_router)
    app.include_router(bookings_router)
    return app
