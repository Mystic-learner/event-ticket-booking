from pathlib import Path

import sqlalchemy as sa
from alembic import command
from alembic.config import Config

import app.models  # noqa: F401  (registers every table on Base.metadata)
from app.core.database import Base, make_engine

BACKEND_DIR = Path(__file__).resolve().parents[2]


def test_upgrade_head_creates_every_table_and_column_the_models_declare(tmp_path: Path):
    url = f"sqlite:///{(tmp_path / 'migrated.db').as_posix()}"
    config = Config(str(BACKEND_DIR / "alembic.ini"))
    config.set_main_option("script_location", str(BACKEND_DIR / "migrations"))
    config.set_main_option("sqlalchemy.url", url)

    command.upgrade(config, "head")

    inspector = sa.inspect(make_engine(url))
    declared_tables = {table.name for table in Base.metadata.sorted_tables}
    assert declared_tables <= set(inspector.get_table_names())
    for table in Base.metadata.sorted_tables:
        migrated_columns = {column["name"] for column in inspector.get_columns(table.name)}
        assert migrated_columns == set(table.columns.keys()), table.name
