"""Command line tool that creates an administrator account."""

from sqlalchemy.engine import Engine


def main(argv: list[str] | None = None, engine: Engine | None = None) -> int:
    """Create an admin account from command line arguments; return the exit code."""
    raise NotImplementedError
