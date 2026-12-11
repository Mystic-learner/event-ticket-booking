from app.models import Role
from app.services.auth_service import AuthService
from tests.support.api import EMAIL, PASSWORD


def test_create_admin_stores_an_account_with_the_admin_role(auth_service: AuthService):
    admin = auth_service.create_admin("Root", EMAIL, PASSWORD)

    assert admin.role == Role.ADMIN
    assert auth_service.authenticate(EMAIL, PASSWORD).id == admin.id
