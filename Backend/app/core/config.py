import os
from functools import lru_cache
from typing import List

from pydantic import Field, field_validator, ConfigDict
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        case_sensitive=False,
        env_ignore={"allowed_origins", "ALLOWED_ORIGINS"},
        extra="ignore",
    )

    app_name: str = "LegalCraft"
    environment: str = "local"
    debug: bool = True

    database_url: str
    jwt_secret: str
    jwt_algorithm: str = "HS256"
    jwt_exp_minutes: int = 60

    s3_bucket: str
    s3_region: str = "us-east-1"
    aws_access_key_id: str | None = None
    aws_secret_access_key: str | None = None

    allowed_origins: str | List[str] = "http://localhost:5173,http://localhost:3000,http://127.0.0.1:5173,http://127.0.0.1:3000"
    ollama_host: str = "http://localhost:11434"
    ollama_model: str = "mistral"
    gemini_ai_api_key: str | None = None

    mock_llm: bool = False
    upload_max_mb: int = 25

    @field_validator("allowed_origins", mode="before")
    @classmethod
    def normalize_allowed_origins(cls, value: List[str] | str | None) -> List[str]:
        if value is None or value == "":
            return []
        if isinstance(value, str):
            return [item.strip() for item in value.split(",") if item.strip()]
        return value


@lru_cache()
def get_settings() -> Settings:
    settings = Settings()
    env_origins = os.getenv("ALLOWED_ORIGINS")
    if env_origins:
        settings.allowed_origins = [item.strip() for item in env_origins.split(",") if item.strip()]
    elif isinstance(settings.allowed_origins, str):
        items = [item.strip() for item in settings.allowed_origins.split(",") if item.strip()]
        settings.allowed_origins = items
    return settings
