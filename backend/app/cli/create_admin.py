"""Command line tool that creates an administrator account.

Usage: python -m app.cli.create_admin --name "Root" --email root@example.com
The password is read from ADMIN_PASSWORD, or prompted for when that is not set.
"""

import argparse
import getpass
import os
import sys

from pydantic import EmailStr, TypeAdapter, ValidationError
from sqlalchemy.engine import Engine
from sqlalchemy.orm import Session

from app.core.database import make_engine
from app.core.errors import AppError
from app.core.security import PasswordHasher
from app.core.settings import Settings
from app.repositories.user_repository import UserRepository
from app.schemas.auth import PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH
from app.services.auth_service import AuthService

PASSWORD_ENV_VAR = "ADMIN_PASSWORD"
EMAIL_VALIDATOR = TypeAdapter(EmailStr)


def _parse_args(argv: list[str] | None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Create an administrator account.")
    parser.add_argument("--name", required=True)
    parser.add_argument("--email", required=True)
    return parser.parse_args(argv)


def _fail(message: str) -> int:
    """Report an error on stderr and return the failing exit code."""
    print(f"error: {message}", file=sys.stderr)
    return 1


def main(argv: list[str] | None = None, engine: Engine | None = None) -> int:
    """Create an admin account from command line arguments; return the exit code."""
    args = _parse_args(argv)
    try:
        EMAIL_VALIDATOR.validate_python(args.email.strip())
    except ValidationError:
        return _fail("the email address is not valid")

    password = os.environ.get(PASSWORD_ENV_VAR) or getpass.getpass("Password: ")
    if not PASSWORD_MIN_LENGTH <= len(password) <= PASSWORD_MAX_LENGTH:
        return _fail(
            f"the password must be {PASSWORD_MIN_LENGTH}-{PASSWORD_MAX_LENGTH} characters long"
        )

    engine = engine if engine is not None else make_engine(Settings().database_url)
    with Session(engine) as session:
        service = AuthService(UserRepository(session), PasswordHasher())
        try:
            admin = service.create_admin(args.name, args.email, password)
            session.commit()
        except AppError as error:
            return _fail(error.message)
        print(f"Created admin account {admin.email}")
    return 0


if __name__ == "__main__":  # pragma: no cover
    raise SystemExit(main())
