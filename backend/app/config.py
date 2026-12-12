from functools import lru_cache

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "Sparta API"
    environment: str = "development"
    database_url: str = "postgresql+asyncpg://sparta:sparta@postgres:5432/sparta"
    redis_url: str = "redis://redis:6379/0"
    jwt_secret: str = "change-me-in-production"
    admin_password: str = ""
    jwt_expire_minutes: int = 60 * 24
    cors_origins: str = "http://localhost:5173,http://localhost:8080"

    @field_validator("database_url", mode="before")
    @classmethod
    def async_database_url(cls, value):
        value = str(value)
        if value.startswith("postgres://"):
            return value.replace("postgres://", "postgresql+asyncpg://", 1)
        if value.startswith("postgresql://"):
            return value.replace("postgresql://", "postgresql+asyncpg://", 1)
        return value

    model_config = SettingsConfigDict(env_file=".env", env_prefix="SPARTA_", extra="ignore")

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
