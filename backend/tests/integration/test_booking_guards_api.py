import pytest
from fastapi.testclient import TestClient


@pytest.mark.parametrize(
    ("method", "path"), [("post", "/api/bookings/1/cancel"), ("get", "/api/bookings/me")]
)
def test_booking_routes_require_a_token(client: TestClient, method: str, path: str):
    response = client.request(method, path)

    assert response.status_code == 401
    assert response.json()["error"]["code"] == "UNAUTHENTICATED"
