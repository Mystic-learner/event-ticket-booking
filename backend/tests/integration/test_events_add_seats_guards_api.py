from fastapi.testclient import TestClient

from tests.support.api import user_headers

ADD_SEATS_PATH = "/api/events/1/add-seats"


def test_add_seats_answers_401_without_a_token(client: TestClient):
    response = client.post(ADD_SEATS_PATH, json={"seats": 5})

    assert response.status_code == 401
    assert response.json()["error"]["code"] == "UNAUTHENTICATED"


def test_add_seats_answers_403_for_regular_users(client: TestClient):
    response = client.post(ADD_SEATS_PATH, json={"seats": 5}, headers=user_headers(client))

    assert response.status_code == 403
    assert response.json()["error"]["code"] == "FORBIDDEN"
