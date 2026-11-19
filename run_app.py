"""
SOLAR SENTINEL AI - Application Launcher
STARFORGE Software Track SW-2: Solar Flare Probability Forecaster
"""

import os
import sys
import uvicorn

if __name__ == "__main__":
    print("=" * 70)
    print("SOLAR SENTINEL AI - Space Weather Intelligence Platform")
    print("STARFORGE SW-2: Solar Flare Probability Forecaster")
    print("=" * 70)
    print("Unified Application Server starting on: http://localhost:8000")
    print("Open Command Center Dashboard at:       http://localhost:8000")
    print("API Documentation (Swagger UI) at:      http://localhost:8000/docs")
    print("=" * 70)

    uvicorn.run(
        "backend.app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=False
    )
