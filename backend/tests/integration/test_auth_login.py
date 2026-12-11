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
