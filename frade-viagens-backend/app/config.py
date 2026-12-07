from functools import lru_cache

from pydantic import field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

SECRET_PADRAO = "troque-esta-chave-em-producao"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = "postgresql+psycopg://postgres:postgres@localhost:5432/frade_viagens"
    secret_key: str = SECRET_PADRAO
    ambiente: str = "desenvolvimento"
    access_token_expire_minutes: int = 60 * 24 * 7
    cors_origins: str = "http://localhost:5173"
    validar_cpf: bool = True
    timezone: str = "America/Fortaleza" 
    @field_validator("database_url")
    @classmethod
    def _usar_driver_psycopg(cls, v: str) -> str:
        for prefixo in ("postgres://", "postgresql://"):
            if v.startswith(prefixo):
                return "postgresql+psycopg://" + v[len(prefixo):]
        return v

    @model_validator(mode="after")
    def _exigir_segredo_em_producao(self) -> "Settings":
        if self.ambiente.lower().startswith("prod") and self.secret_key == SECRET_PADRAO:
            raise ValueError("Defina SECRET_KEY no ambiente de produção.")
        return self

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip().rstrip("/") for o in self.cors_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
