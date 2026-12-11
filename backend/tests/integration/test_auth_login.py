import pytest

from app.core.errors import InvalidCredentialsError
from app.services.auth_service import AuthService
from tests.support.api import EMAIL, PASSWORD


def test_authenticate_returns_the_matching_user(auth_service: AuthService):
    registered = auth_service.register("Asha", EMAIL, PASSWORD)

    assert auth_service.authenticate("  ASHA@Example.com ", PASSWORD).id == registered.id


def test_authenticate_rejects_an_unknown_email(auth_service: AuthService):
    with pytest.raises(InvalidCredentialsError):
        auth_service.authenticate("nobody@example.com", PASSWORD)


def test_authenticate_rejects_a_wrong_password(auth_service: AuthService):
    auth_service.register("Asha", EMAIL, PASSWORD)

    with pytest.raises(InvalidCredentialsError):
        auth_service.authenticate(EMAIL, "wrong-password-1")


def test_wrong_password_and_unknown_email_raise_identical_errors(auth_service: AuthService):
    auth_service.register("Asha", EMAIL, PASSWORD)
    failures = []

    for email, password in [(EMAIL, "wrong-password-1"), ("nobody@example.com", PASSWORD)]:
        with pytest.raises(InvalidCredentialsError) as caught:
            auth_service.authenticate(email, password)
        failures.append((caught.value.code, caught.value.message))

    assert failures[0] == failures[1]
