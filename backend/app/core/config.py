import os
from pathlib import Path
from pydantic_settings import BaseSettings
from typing import Optional
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent.parent
load_dotenv(BASE_DIR / '.env')

class Settings(BaseSettings):
    PROJECT_NAME: str = 'HireArchy API'
    VERSION: str = '2.0.0'
    ENVIRONMENT: str = os.getenv('ENVIRONMENT', 'development')
    BACKEND_URL: str = os.getenv('BACKEND_URL', 'http://localhost:8000')
    FRONTEND_URL: str = os.getenv('FRONTEND_URL', 'http://localhost:5173')
    
    DATABASE_PATH: str = str(BASE_DIR / 'hirearchy.db')
    SUPABASE_URL: str = os.getenv('SUPABASE_URL', 'https://nofbrhwravxtlqxfxohj.supabase.co')
    SUPABASE_ANON_KEY: str = os.getenv('SUPABASE_ANON_KEY', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5vZmJyaHdyYXZ4dGxxeGZ4b2hqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc5MzQ4MTAsImV4cCI6MjEwMzUxMDgxMH0.CGaPzLt8woz0oeluzX5TuR6go5vvr2zjkgqQ1UePpHw')
    SUPABASE_SERVICE_ROLE_KEY: str = os.getenv('SUPABASE_SERVICE_ROLE_KEY', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5vZmJyaHdyYXZ4dGxxeGZ4b2hqIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4NzkzNDgxMCwiZXhwIjoyMTAzNTEwODEwfQ.XCrJgrz3UKYnw9KOYBx9Bi7J4w51mkJQAmjVAO0U7Ig')
    SUPABASE_JWT_SECRET: str = os.getenv('SUPABASE_JWT_SECRET', '7m7R37QzHh0CKq0qESkaqGgKxUWdHT0NCusJHlNL5e5P/8MYZXjs36GWTX46FdYq77haHVeTGLpTCt4vI0pWnQ==')
    
    JWT_SECRET: str = os.getenv('JWT_SECRET', 'hirearchy-secret-key-super-secure-production-ready-2026')
    JWT_ALGORITHM: str = 'HS256'
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7
    
    REDIS_URL: Optional[str] = os.getenv('REDIS_URL')
    RESEND_API_KEY: Optional[str] = os.getenv('RESEND_API_KEY')

    class Config:
        case_sensitive = True
        extra = 'allow'

settings = Settings()
