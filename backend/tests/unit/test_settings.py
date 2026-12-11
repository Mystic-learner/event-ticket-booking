import pytest

from app.core.settings import DEFAULT_JWT_SECRET, Settings

SETTING_VARIABLES = [
    "ENV",
    "DATABASE_URL",
    "JWT_SECRET",
    "ACCESS_TOKEN_EXPIRE_MINUTES",
    "CORS_ORIGINS",
]


@pytest.fixture(autouse=True)
def clean_environment(monkeypatch: pytest.MonkeyPatch) -> None:
    for name in SETTING_VARIABLES:
        monkeypatch.delenv(name, raising=False)


def load_settings(**overrides) -> Settings:
    return Settings(_env_file=None, **overrides)


def test_defaults_describe_a_local_development_setup():
    settings = load_settings()

    assert settings.env == "development"
    assert settings.database_url.startswith("postgresql+psycopg://")
    assert settings.jwt_secret == DEFAULT_JWT_SECRET
    assert settings.access_token_expire_minutes == 60
    assert settings.cors_origins == ["http://localhost:5173"]
