from sqlalchemy.orm import Session

from app.cli.create_admin import main
from app.core.security import PasswordHasher
from app.repositories.user_repository import UserRepository
from app.services.auth_service import AuthService
from tests.support.api import EMAIL, PASSWORD

ARGS = ["--name", "Root", "--email", EMAIL]


def test_cli_creates_an_admin_who_can_log_in(engine, fresh_schema, monkeypatch):
    monkeypatch.setenv("ADMIN_PASSWORD", PASSWORD)

    assert main(ARGS, engine=engine) == 0

    with Session(engine) as session:
        service = AuthService(UserRepository(session), PasswordHasher())
        assert service.authenticate(EMAIL, PASSWORD).role == "admin"
