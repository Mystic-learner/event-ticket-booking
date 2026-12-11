from fastapi.testclient import TestClient

from app.core.errors import UnauthenticatedError
from app.main import create_app


def test_domain_error_is_rendered_with_the_uniform_error_body():
    app = create_app()

    @app.get("/boom")
    def boom():
        raise UnauthenticatedError()

    client = TestClient(app, raise_server_exceptions=False)

    response = client.get("/boom")

    assert response.status_code == 401
    assert response.json() == {
        "error": {"code": "UNAUTHENTICATED", "message": "Authentication required"}
    }
