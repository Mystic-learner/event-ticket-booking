from fastapi.testclient import TestClient


def test_unknown_route_uses_the_uniform_error_body(client: TestClient):
    response = client.get("/api/does-not-exist")

    assert response.status_code == 404
    assert response.json() == {"error": {"code": "NOT_FOUND", "message": "Not Found"}}


def test_wrong_method_uses_the_uniform_error_body(client: TestClient):
    response = client.delete("/health")

    assert response.status_code == 405
    assert response.json()["error"]["code"] == "METHOD_NOT_ALLOWED"
