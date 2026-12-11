"""FastAPI application factory."""

from fastapi import FastAPI

from app.api.errors import register_exception_handlers
from app.api.health import router as health_router


def create_app() -> FastAPI:
    """Build the FastAPI application."""
    app = FastAPI(title="Event Ticket Booking")
    register_exception_handlers(app)
    app.include_router(health_router)
    return app
