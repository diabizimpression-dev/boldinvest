from pydantic_settings import BaseSettings
from functools import lru_cache

class Settings(BaseSettings):
    """Configuration centralisée via variables d'environnement."""
    
    # Base de données
    database_url: str = "postgresql+asyncpg://boldinvest:boldinvest_secret@localhost:5432/boldinvest"
    
    # Redis
    redis_url: str = "redis://localhost:6379"
    
    # Firebase
    firebase_project_id: str = ""
    
    # APIs financières
    alpha_vantage_key: str = ""
    fmp_key: str = ""
    polygon_key: str = ""
    fred_key: str = ""
    news_api_key: str = ""
    
    # App
    app_name: str = "Boldinvest API"
    app_version: str = "1.0.0"
    debug: bool = False
    
    class Config:
        env_file = ".env"
        case_sensitive = False

@lru_cache()
def get_settings() -> Settings:
    return Settings()
