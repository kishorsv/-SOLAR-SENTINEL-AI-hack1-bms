"""
Configuration for SOLAR SENTINEL AI Backend
"""

import os
from pydantic import BaseModel

class Settings(BaseModel):
    APP_NAME: str = "SOLAR SENTINEL AI"
    APP_VERSION: str = "1.0.0"
    ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development")
    PORT: int = int(os.getenv("PORT", 8000))
    HOST: str = os.getenv("HOST", "0.0.0.0")
    
    # External APIs
    NOAA_XRAYS_1DAY_URL: str = "https://services.swpc.noaa.gov/json/goes/primary/xrays-1-day.json"
    NOAA_XRAYS_3DAY_URL: str = "https://services.swpc.noaa.gov/json/goes/primary/xrays-3-day.json"
    NOAA_SCALES_URL: str = "https://services.swpc.noaa.gov/products/noaa-scales.json"
    
    NASA_API_KEY: str = os.getenv("NASA_API_KEY", "DEMO_KEY")
    NASA_DONKI_FLR_URL: str = "https://api.nasa.gov/DONKI/FLR"
    
    # Supabase (optional for external persistence)
    SUPABASE_URL: str = os.getenv("SUPABASE_URL", "")
    SUPABASE_KEY: str = os.getenv("SUPABASE_KEY", "")
    
    # Gemini API Key (optional for AI Scientific Assistant)
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")

settings = Settings()
