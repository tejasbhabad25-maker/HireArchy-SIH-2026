import os
from pathlib import Path
from typing import Optional
from pydantic_settings import BaseSettings, SettingsConfigDict
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent.parent
load_dotenv(BASE_DIR / '.env')


class Settings(BaseSettings):
    """Central application configuration, populated from environment variables / .env"""

    PROJECT_NAME: str = 'HireArchy API'
    VERSION: str = '3.0.0'

    # Supabase (optional — used if configured, SQLite fallback otherwise)
    SUPABASE_URL: str = os.getenv('SUPABASE_URL', '')
    SUPABASE_ANON_KEY: str = os.getenv('SUPABASE_ANON_KEY', '')
    SUPABASE_SERVICE_ROLE_KEY: str = os.getenv('SUPABASE_SERVICE_ROLE_KEY', '')
    SUPABASE_JWT_SECRET: str = os.getenv('SUPABASE_JWT_SECRET', '')

    # SQLite (primary database)
    DATABASE_PATH: str = str(BASE_DIR / 'hirearchy.db')

    # App
    ENVIRONMENT: str = os.getenv('ENVIRONMENT', 'development')
    BACKEND_URL: str = os.getenv('BACKEND_URL', 'http://localhost:8000')
    FRONTEND_URL: str = os.getenv('FRONTEND_URL', 'http://localhost:5173')

    # JWT (local tokens)
    JWT_SECRET: str = os.getenv('JWT_SECRET', 'hirearchy-secret-key-super-secure-production-ready-2026')
    JWT_ALGORITHM: str = 'HS256'
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days

    # Optional integrations
    REDIS_URL: Optional[str] = os.getenv('REDIS_URL')
    RESEND_API_KEY: Optional[str] = os.getenv('RESEND_API_KEY')
    TWILIO_ACCOUNT_SID: Optional[str] = os.getenv('TWILIO_ACCOUNT_SID')
    TWILIO_AUTH_TOKEN: Optional[str] = os.getenv('TWILIO_AUTH_TOKEN')
    TWILIO_PHONE_NUMBER: Optional[str] = os.getenv('TWILIO_PHONE_NUMBER')

    model_config = SettingsConfigDict(
        env_file=str(BASE_DIR / '.env'),
        case_sensitive=True,
        extra='allow'
    )

    @property
    def supabase_configured(self) -> bool:
        return bool(self.SUPABASE_URL and self.SUPABASE_SERVICE_ROLE_KEY)


settings = Settings()
