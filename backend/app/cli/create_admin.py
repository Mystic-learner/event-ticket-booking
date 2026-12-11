"""Command line tool that creates an administrator account.

Usage: python -m app.cli.create_admin --name "Root" --email root@example.com
The password is read from ADMIN_PASSWORD, or prompted for when that is not set.
"""

import argparse
import getpass
import os

from sqlalchemy.engine import Engine
from sqlalchemy.orm import Session

from app.core.database import make_engine
from app.core.security import PasswordHasher
from app.core.settings import Settings
from app.repositories.user_repository import UserRepository
from app.services.auth_service import AuthService

PASSWORD_ENV_VAR = "ADMIN_PASSWORD"


def _parse_args(argv: list[str] | None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Create an administrator account.")
    parser.add_argument("--name", required=True)
    parser.add_argument("--email", required=True)
    return parser.parse_args(argv)


def main(argv: list[str] | None = None, engine: Engine | None = None) -> int:
    """Create an admin account from command line arguments; return the exit code."""
    args = _parse_args(argv)
    password = os.environ.get(PASSWORD_ENV_VAR) or getpass.getpass("Password: ")
    engine = engine if engine is not None else make_engine(Settings().database_url)
    with Session(engine) as session:
        service = AuthService(UserRepository(session), PasswordHasher())
        admin = service.create_admin(args.name, args.email, password)
        session.commit()
        print(f"Created admin account {admin.email}")
    return 0


if __name__ == "__main__":  # pragma: no cover
    raise SystemExit(main())
