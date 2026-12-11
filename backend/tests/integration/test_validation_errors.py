from fastapi.testclient import TestClient
from pydantic import BaseModel, StrictInt

from app.main import create_app


class Payload(BaseModel):
    tickets: StrictInt


def test_request_validation_failure_uses_the_uniform_error_body():
    app = create_app()

    @app.post("/echo")
    def echo(payload: Payload) -> Payload:
        return payload

    client = TestClient(app, raise_server_exceptions=False)

    response = client.post("/echo", json={"tickets": "2"})

    body = response.json()
    assert response.status_code == 422
    assert list(body) == ["error"]
    assert body["error"]["code"] == "VALIDATION_ERROR"
    assert body["error"]["message"].startswith("tickets:")
