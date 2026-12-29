"""Settings from the environment."""

from pathlib import Path

from pydantic import Field, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Secrets and addresses, read from the environment or a local .env file."""

    model_config = SettingsConfigDict(
        env_file=Path(__file__).parent.parent / ".env", extra="ignore"
    )

    database_url: SecretStr
    admin_username: str = Field(min_length=1)
    admin_password_hash: SecretStr
    session_secret: SecretStr = Field(min_length=32)
    cloudinary_cloud_name: str
    cloudinary_api_key: str
    cloudinary_api_secret: SecretStr
    mail_from: str = ""
    mail_password: SecretStr = SecretStr("")
    mail_to: str = ""
