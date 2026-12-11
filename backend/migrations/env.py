"""Alembic environment: runs migrations against the configured database."""

from alembic import context
from sqlalchemy import engine_from_config, pool

import app.models  # noqa: F401  (registers every table on Base.metadata)
from app.core.database import Base
from app.core.settings import Settings

config = context.config


def run_migrations() -> None:
    """Apply migrations to sqlalchemy.url, falling back to DATABASE_URL."""
    if not config.get_main_option("sqlalchemy.url"):
        config.set_main_option("sqlalchemy.url", Settings().database_url.replace("%", "%%"))
    connectable = engine_from_config(
        config.get_section(config.config_ini_section, {}),
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )
    with connectable.connect() as connection:
        context.configure(connection=connection, target_metadata=Base.metadata)
        with context.begin_transaction():
            context.run_migrations()


run_migrations()
