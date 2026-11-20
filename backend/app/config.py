"""
Configuration for SOLAR SENTINEL AI Backend
Implements production environment validation, security settings, and safe diagnostics.
"""

import os
from typing import List, Dict, Any
from pydantic import BaseModel

class Settings(BaseModel):
    APP_NAME: str = "SOLAR SENTINEL AI"
    APP_VERSION: str = "2.0.0"
    ENVIRONMENT: str = os.getenv("ENVIRONMENT", "production")
    PORT: int = int(os.getenv("PORT", 8000))
    HOST: str = os.getenv("HOST", "0.0.0.0")
    
    # Security & CORS
    ALLOWED_ORIGINS: List[str] = [
        origin.strip()
        for origin in os.getenv(
            "ALLOWED_ORIGINS",
            "http://localhost:8000,http://127.0.0.1:8000,http://localhost:5173,http://127.0.0.1:5173,*"
        ).split(",")
        if origin.strip()
    ]
    
    # Caching & Concurrency Optimization
    CACHE_TTL_OBSERVATIONS_SEC: int = int(os.getenv("CACHE_TTL_OBSERVATIONS_SEC", 15))
    CACHE_TTL_FORECAST_SEC: int = int(os.getenv("CACHE_TTL_FORECAST_SEC", 30))
    CACHE_TTL_SOLAR_WIND_SEC: int = int(os.getenv("CACHE_TTL_SOLAR_WIND_SEC", 30))
    CACHE_TTL_GEOMAGNETIC_SEC: int = int(os.getenv("CACHE_TTL_GEOMAGNETIC_SEC", 30))
    CACHE_TTL_EVENTS_SEC: int = int(os.getenv("CACHE_TTL_EVENTS_SEC", 60))
    
    # Rate Limiting
    RATE_LIMIT_RPM: int = int(os.getenv("RATE_LIMIT_RPM", 240))
    RATE_LIMIT_BURST: int = int(os.getenv("RATE_LIMIT_BURST", 40))
    
    # External Space Weather APIs
    NOAA_XRAYS_1DAY_URL: str = "https://services.swpc.noaa.gov/json/goes/primary/xrays-1-day.json"
    NOAA_XRAYS_3DAY_URL: str = "https://services.swpc.noaa.gov/json/goes/primary/xrays-3-day.json"
    NOAA_SCALES_URL: str = "https://services.swpc.noaa.gov/products/noaa-scales.json"
    
    NASA_API_KEY: str = os.getenv("NASA_API_KEY", "DEMO_KEY")
    NASA_DONKI_FLR_URL: str = "https://api.nasa.gov/DONKI/FLR"
    
    # Supabase (optional for external persistence)
    SUPABASE_URL: str = os.getenv("SUPABASE_URL", "")
    SUPABASE_KEY: str = os.getenv("SUPABASE_KEY", "")
    
    # Google Gemini API Key (optional for AI Scientific Assistant)
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")

    def get_safe_diagnostics(self) -> Dict[str, Any]:
        """Returns safe configuration status without exposing sensitive values or keys."""
        return {
            "app_name": self.APP_NAME,
            "version": self.APP_VERSION,
            "environment": self.ENVIRONMENT,
            "port": self.PORT,
            "host": self.HOST,
            "allowed_origins_count": len(self.ALLOWED_ORIGINS),
            "nasa_api_key_configured": bool(self.NASA_API_KEY and self.NASA_API_KEY != "DEMO_KEY"),
            "nasa_api_mode": "personal_key" if (self.NASA_API_KEY and self.NASA_API_KEY != "DEMO_KEY") else "demo_key",
            "supabase_url_configured": bool(self.SUPABASE_URL),
            "supabase_key_configured": bool(self.SUPABASE_KEY),
            "gemini_api_key_configured": bool(self.GEMINI_API_KEY),
            "cache_ttl_forecast_sec": self.CACHE_TTL_FORECAST_SEC,
            "rate_limit_rpm": self.RATE_LIMIT_RPM
        }

settings = Settings()
