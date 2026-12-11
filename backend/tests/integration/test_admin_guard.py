import pytest
from fastapi.testclient import TestClient
from sqlalchemy import update
from sqlalchemy.engine import Engine
from sqlalchemy.orm import Session

from app.api.deps import AdminDep
from app.models import Role, User
from tests.support.api import EMAIL, login_headers, register

ADMIN_ONLY_PATH = "/api/test-only/admin"


@pytest.fixture
def guarded_client(client: TestClient) -> TestClient:
    @client.app.get(ADMIN_ONLY_PATH)
    def admin_only(user: AdminDep) -> dict[str, str]:
        return {"email": user.email}

    return client


def promote_to_admin(engine: Engine, email: str) -> None:
    with Session(engine) as session:
        session.execute(update(User).where(User.email == email).values(role=Role.ADMIN.value))
        session.commit()


def test_admin_reaches_an_admin_only_route(guarded_client: TestClient, engine: Engine):
    register(guarded_client)
    promote_to_admin(engine, EMAIL)

    response = guarded_client.get(ADMIN_ONLY_PATH, headers=login_headers(guarded_client))

    assert response.status_code == 200
    assert response.json() == {"email": EMAIL}


def test_regular_user_is_forbidden_from_an_admin_only_route(guarded_client: TestClient):
    register(guarded_client)

    response = guarded_client.get(ADMIN_ONLY_PATH, headers=login_headers(guarded_client))

    assert response.status_code == 403
    assert response.json() == {
        "error": {
            "code": "FORBIDDEN",
            "message": "You do not have permission to perform this action",
        }
    }


def test_anonymous_caller_gets_401_not_403(guarded_client: TestClient):
    response = guarded_client.get(ADMIN_ONLY_PATH)

    assert response.status_code == 401
    assert response.json()["error"]["code"] == "UNAUTHENTICATED"
