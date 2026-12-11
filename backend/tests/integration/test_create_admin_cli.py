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


def test_cli_refuses_a_duplicate_email(engine, fresh_schema, monkeypatch, capsys):
    monkeypatch.setenv("ADMIN_PASSWORD", PASSWORD)
    assert main(ARGS, engine=engine) == 0

    assert main(ARGS, engine=engine) == 1

    assert "already exists" in capsys.readouterr().err


def test_cli_refuses_a_password_outside_the_allowed_length(
    engine, fresh_schema, monkeypatch, capsys
):
    monkeypatch.setenv("ADMIN_PASSWORD", "short")

    assert main(ARGS, engine=engine) == 1

    assert "8-128" in capsys.readouterr().err
    with Session(engine) as session:
        assert UserRepository(session).get_by_email(EMAIL) is None


def test_cli_refuses_an_invalid_email(engine, fresh_schema, monkeypatch, capsys):
    monkeypatch.setenv("ADMIN_PASSWORD", PASSWORD)

    assert main(["--name", "Root", "--email", "not-an-email"], engine=engine) == 1

    assert "email" in capsys.readouterr().err
