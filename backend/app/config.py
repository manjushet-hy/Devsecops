"""
GateRail Backend Configuration
Handles environment settings, CORS policies, and server parameters.
"""

from pathlib import Path
from typing import List, Union
from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_ROOT = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
    )

    host: str = "0.0.0.0"
    port: int = 8000
    environment: str = "development"
    allowed_origins: Union[str, List[str]] = "http://localhost:5173"
    nvd_data_dir: Path = BACKEND_ROOT / "data" / "nvd"

    @property
    def cors_origins(self) -> List[str]:
        if isinstance(self.allowed_origins, str):
            return [origin.strip() for origin in self.allowed_origins.split(",") if origin.strip()]
        return self.allowed_origins

    @property
    def nvd_db_path(self) -> Path:
        return self.nvd_data_dir / "nvd.sqlite"


settings = Settings()
