"""Shared fixtures: a throwaway database and a clean schema for every test."""

import os
import shutil
import tempfile
from collections.abc import Iterator
from pathlib import Path

import pytest
from sqlalchemy.engine import Engine
from sqlalchemy.orm import Session

import app.models  # noqa: F401  (registers every table on Base.metadata)
from app.core.database import Base, make_engine


@pytest.fixture(scope="session")
def engine() -> Iterator[Engine]:
    """Engine for TEST_DATABASE_URL, or a temporary SQLite file deleted afterwards."""
    configured_url = os.environ.get("TEST_DATABASE_URL")
    workdir: Path | None = None
    if configured_url:
        url = configured_url
    else:
        workdir = Path(tempfile.mkdtemp(prefix="ticketing-tests-"))
        url = f"sqlite:///{(workdir / 'test.db').as_posix()}"
    test_engine = make_engine(url)
    yield test_engine
    test_engine.dispose()
    if workdir is not None:
        shutil.rmtree(workdir, ignore_errors=True)


@pytest.fixture
def fresh_schema(engine: Engine) -> None:
    """Drop and recreate every table so each test starts from an empty schema."""
    Base.metadata.drop_all(engine)
    Base.metadata.create_all(engine)


@pytest.fixture
def db_session(engine: Engine, fresh_schema: None) -> Iterator[Session]:
    """A session on a freshly created schema."""
    with Session(engine) as session:
        yield session
