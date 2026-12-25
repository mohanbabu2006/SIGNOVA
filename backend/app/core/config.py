import secrets
from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

ROOT = Path(__file__).resolve().parents[3]
DATA_DIR = ROOT / "data"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=ROOT / ".env", env_prefix="SIGNOVA_", extra="ignore")
    database_url: str = f"sqlite:///{(DATA_DIR / 'signova.db').as_posix()}"
    secret_key: str = ""
    token_minutes: int = 60 * 12
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"

    def key(self) -> str:
        """Configured secret, or a random one generated once and kept in data/secret.key."""
        if self.secret_key:
            if len(self.secret_key) < 32:
                raise RuntimeError("SIGNOVA_SECRET_KEY must be at least 32 characters")
            return self.secret_key
        path = DATA_DIR / "secret.key"
        if not path.exists():
            DATA_DIR.mkdir(exist_ok=True)
            path.write_text(secrets.token_urlsafe(48))
        return path.read_text().strip()


@lru_cache
def get_settings() -> Settings:
    DATA_DIR.mkdir(exist_ok=True)
    return Settings()
