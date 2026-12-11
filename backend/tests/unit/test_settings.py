import pytest
from pydantic import ValidationError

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


def test_environment_variables_override_defaults_and_split_origins(
    monkeypatch: pytest.MonkeyPatch,
):
    monkeypatch.setenv("DATABASE_URL", "sqlite:///custom.db")
    monkeypatch.setenv("ACCESS_TOKEN_EXPIRE_MINUTES", "15")
    monkeypatch.setenv("CORS_ORIGINS", "https://a.test, https://b.test")

    settings = load_settings()

    assert settings.database_url == "sqlite:///custom.db"
    assert settings.access_token_expire_minutes == 15
    assert settings.cors_origins == ["https://a.test", "https://b.test"]


def test_production_refuses_to_start_with_the_default_jwt_secret():
    with pytest.raises(ValidationError, match="JWT_SECRET"):
        load_settings(env="production")


def test_production_accepts_a_custom_jwt_secret():
    settings = load_settings(env="production", jwt_secret="x" * 48)

    assert settings.env == "production"
