from fastapi.testclient import TestClient

from tests.integration.conftest import ALLOWED_ORIGIN

PREFLIGHT = {
    "Access-Control-Request-Method": "POST",
    "Access-Control-Request-Headers": "authorization,content-type",
}


def test_preflight_from_a_configured_origin_is_allowed(client: TestClient):
    response = client.options("/api/auth/login", headers={"Origin": ALLOWED_ORIGIN, **PREFLIGHT})

    assert response.status_code == 200
    assert response.headers["access-control-allow-origin"] == ALLOWED_ORIGIN
    assert "authorization" in response.headers["access-control-allow-headers"].lower()


def test_an_origin_that_is_not_configured_gets_no_cors_headers(client: TestClient):
    response = client.options(
        "/api/auth/login", headers={"Origin": "https://evil.example", **PREFLIGHT}
    )

    assert "access-control-allow-origin" not in response.headers


def test_normal_responses_carry_the_cors_header_for_a_configured_origin(client: TestClient):
    response = client.get("/health", headers={"Origin": ALLOWED_ORIGIN})

    assert response.headers["access-control-allow-origin"] == ALLOWED_ORIGIN
