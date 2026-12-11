import pytest
from fastapi.testclient import TestClient

from tests.support.api import user_headers


@pytest.mark.parametrize(
    ("params", "code"),
    [
        ({"min_price": "-1"}, "VALIDATION_ERROR"),
        ({"max_price": "10.999"}, "VALIDATION_ERROR"),
        ({"min_price": "abc"}, "VALIDATION_ERROR"),
        ({"date_from": "2026-03-01T18:00:00"}, "VALIDATION_ERROR"),
        ({"date_to": "tomorrow"}, "VALIDATION_ERROR"),
        ({"name": "n" * 201}, "VALIDATION_ERROR"),
        ({"min_price": "30", "max_price": "10"}, "INVALID_SEARCH"),
        (
            {"date_from": "2026-03-02T00:00:00Z", "date_to": "2026-03-01T00:00:00Z"},
            "INVALID_SEARCH",
        ),
    ],
)
def test_search_rejects_invalid_parameters(client: TestClient, params: dict, code: str):
    response = client.get("/api/events/search", params=params, headers=user_headers(client))

    assert response.status_code == 422
    assert response.json()["error"]["code"] == code
