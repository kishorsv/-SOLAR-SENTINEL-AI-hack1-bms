"""
SOLAR SENTINEL AI - FastAPI Machine Learning & Space Weather Backend
STARFORGE Software Track SW-2: Solar Flare Probability Forecaster
"""

import logging
from datetime import datetime, timezone
from typing import List, Dict, Any, Optional
from fastapi import FastAPI, HTTPException, Query, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from backend.app.config import settings
from backend.app.models.schemas import (
    Observation,
    FlareEvent,
    ForecastPrediction,
    ModelMetrics,
    SolarAlert,
    DataObservatoryHealth,
    AssistantQuery,
    AssistantResponse
)
from backend.app.services.noaa_service import noaa_service
from backend.app.services.nasa_service import nasa_service
from backend.app.services.ml_service import ml_service
from backend.app.services.alert_service import alert_service
from backend.app.services.assistant_service import assistant_service
from backend.app.services.supabase_service import supabase_service

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("solar_sentinel.api")

app = FastAPI(
    title="SOLAR SENTINEL AI API",
    description="Operational Space Weather Intelligence & Solar Flare Probability Forecaster",
    version="1.0.0"
)

# Enable CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    index_file = os.path.join(DIST_DIR, "index.html")
    if os.path.exists(index_file):
        return FileResponse(index_file)
    return {
        "system": "SOLAR SENTINEL AI",
        "challenge": "STARFORGE SW-2 Solar Flare Probability Forecaster",
        "status": "operational",
        "docs": "/docs",
        "timestamp": datetime.now(timezone.utc).isoformat()
    }

@app.get("/api")
def api_root():
    return {
        "system": "SOLAR SENTINEL AI API",
        "status": "operational",
        "docs": "/docs"
    }

@app.get("/health", response_model=DataObservatoryHealth)
@app.get("/api/health", response_model=DataObservatoryHealth)
def get_health():
    """
    Returns complete data observatory health status across NOAA, NASA, ML, and Database.
    """
    latest_obs = noaa_service.fetch_live_xrays()
    noaa_health = noaa_service.get_health_status()
    nasa_health = nasa_service.get_health_status()
    db_health = supabase_service.get_health_status()
    
    return {
        "status": "healthy" if ml_service.is_loaded else "degraded",
        "noaa_goes_api": noaa_health,
        "nasa_donki_api": nasa_health,
        "ml_model_service": {
            "status": "operational" if ml_service.is_loaded else "unavailable",
            "model_name": "RandomForest-Calibrated",
            "model_version": "1.0.0",
            "calibrated": True
        },
        "database": db_health,
        "last_sync_timestamp": datetime.now(timezone.utc),
        "total_cached_observations": len(latest_obs),
        "total_recorded_events": nasa_health["recorded_events"]
    }

@app.get("/observations/latest")
@app.get("/api/observations/latest")
def get_latest_observation():
    """
    Returns latest real-time GOES X-ray observation with calculated flare class.
    """
    return noaa_service.get_latest_observation()

@app.get("/observations/history")
@app.get("/api/observations/history")
def get_observation_history(
    hours: int = Query(24, description="Hours of historical observations (1, 6, 24, 72, 168)"),
    satellite: Optional[str] = Query(None, description="Filter by satellite e.g. GOES-16")
):
    """
    Returns historical observations for real-time charts and telemetry inspection.
    """
    days = 3 if hours > 24 else 1
    obs = noaa_service.fetch_live_xrays(days=days)
    if satellite:
        obs = [o for o in obs if o.get("satellite") == satellite]
    return obs

@app.get("/events/recent")
@app.get("/api/events/recent")
def get_recent_flare_events(
    start_date: Optional[str] = Query(None, description="Start date (YYYY-MM-DD)"),
    end_date: Optional[str] = Query(None, description="End date (YYYY-MM-DD)"),
    min_class: Optional[str] = Query(None, description="Minimum flare class filter e.g. 'M', 'X'")
):
    """
    Returns NASA DONKI / NOAA solar flare event catalogue.
    """
    events = nasa_service.fetch_solar_flares(start_date=start_date, end_date=end_date)
    if min_class:
        min_class = min_class.upper()
        events = [e for e in events if e.get("flare_class", "").startswith(min_class)]
    return events

@app.get("/forecast/current", response_model=ForecastPrediction)
@app.get("/api/forecast/current", response_model=ForecastPrediction)
def get_current_forecast():
    """
    Returns current genuine 24-hour calibrated M-class or stronger flare forecast.
    """
    obs = noaa_service.fetch_live_xrays()
    events = nasa_service.fetch_solar_flares()
    forecast = ml_service.predict_24h_flare_probability(
        observations=obs,
        recent_events=events
    )
    # Check for alerts
    latest_obs = noaa_service.get_latest_observation()
    alert_service.evaluate_and_generate_alerts(latest_obs, forecast)
    supabase_service.save_prediction(forecast)
    return forecast

@app.post("/forecast/run", response_model=ForecastPrediction)
@app.post("/api/forecast/run", response_model=ForecastPrediction)
def run_forecast_on_demand():
    """
    Triggers an immediate forecast computation with current live solar observations.
    """
    return get_current_forecast()

@app.get("/forecast/history")
@app.get("/api/forecast/history")
def get_forecast_history():
    """
    Returns forecast issuance history for trend and verification analysis.
    """
    return ml_service.get_forecast_history()

@app.get("/analytics/metrics", response_model=ModelMetrics)
@app.get("/api/analytics/metrics", response_model=ModelMetrics)
def get_model_metrics():
    """
    Returns scientific evaluation metrics: Brier score, TSS, calibration error,
    confusion matrix, and persistence baseline comparison on identical chronological test set.
    """
    metrics = ml_service.get_evaluation_metrics()
    if not metrics:
        raise HTTPException(status_code=503, detail="Model evaluation metrics not yet loaded")
    return metrics

@app.get("/analytics/calibration")
@app.get("/api/analytics/calibration")
def get_calibration_curve():
    """
    Returns calibration curve data points (predicted probability vs observed event frequency).
    """
    metrics = ml_service.get_evaluation_metrics()
    return {
        "calibration_curve": metrics.get("calibration_curve", []),
        "brier_score": metrics.get("brier_score"),
        "baseline_brier": metrics.get("baseline_brier"),
        "calibration_error": metrics.get("calibration_error")
    }

@app.get("/analytics/feature-importance")
@app.get("/api/analytics/feature-importance")
def get_feature_importance():
    """
    Returns ranked feature importances and domain descriptions.
    """
    metrics = ml_service.get_evaluation_metrics()
    importances = metrics.get("feature_importances", {})
    feature_meta = {
        "xrsa_xrsb_ratio": "XRS Hardness Ratio (coronal plasma heating and magnetic reconnection indicator)",
        "max_flux_24h": "Peak XRS-B Flux in past 24h (peak active region energy release)",
        "time_since_m_flare": "Hours since last M-class flare (active region quiescent vs recurrent state)",
        "max_flux_6h": "Peak XRS-B Flux in past 6h (intermediate energy escalation)",
        "flare_count_24h": "Total flare eruptions in past 24h (photospheric flaring frequency)",
        "mean_flux_24h": "Average background flux (underlying active region area)",
        "current_flux_b": "Instantaneous GOES 0.1-0.8 nm irradiance",
        "flux_volatility": "Normalized flux variability (micro-flaring volatility)",
        "max_flux_1h": "Immediate peak flux in past 60 minutes",
        "flux_growth_rate": "Ratio of 1h peak to 6h mean (impulsive phase acceleration)",
        "flux_trend_slope": "Logarithmic flux trajectory slope over 6h",
        "current_flux_a": "Instantaneous GOES 0.05-0.4 nm hard X-ray irradiance",
        "std_flux_24h": "Standard deviation of flux over 24h"
    }
    
    return [
        {
            "feature": feat,
            "importance": imp,
            "description": feature_meta.get(feat, feat)
        }
        for feat, imp in sorted(importances.items(), key=lambda x: x[1], reverse=True)
    ]

@app.get("/alerts")
@app.get("/api/alerts")
def get_alerts():
    """
    Returns current active and historical space weather alerts.
    """
    return alert_service.get_alerts()

@app.post("/alerts/{alert_id}/acknowledge")
@app.post("/api/alerts/{alert_id}/acknowledge")
def acknowledge_alert(alert_id: int):
    """
    Marks an alert as acknowledged by the operator.
    """
    success = alert_service.acknowledge_alert(alert_id)
    if not success:
        raise HTTPException(status_code=404, detail="Alert not found")
    return {"status": "acknowledged", "alert_id": alert_id}

@app.post("/data/sync")
@app.post("/api/data/sync")
def trigger_data_sync(background_tasks: BackgroundTasks):
    """
    Forces immediate re-synchronization with NOAA and NASA external endpoints.
    """
    def do_sync():
        obs = noaa_service.fetch_live_xrays()
        events = nasa_service.fetch_solar_flares()
        supabase_service.log_sync("NOAA GOES Primary", "success", len(obs))
        supabase_service.log_sync("NASA DONKI FLR", "success", len(events))
        
    background_tasks.add_task(do_sync)
    return {
        "status": "sync_initiated",
        "timestamp": datetime.now(timezone.utc).isoformat()
    }

@app.post("/assistant/chat", response_model=AssistantResponse)
@app.post("/api/assistant/chat", response_model=AssistantResponse)
def query_assistant(payload: AssistantQuery):
    """
    Gemini-powered Space Weather Science Assistant.
    Provides explainable domain rationale grounded in real telemetry without hallucinating probabilities.
    """
    obs = noaa_service.get_latest_observation()
    forecast = get_current_forecast()
    metrics = ml_service.get_evaluation_metrics()
    
    return assistant_service.generate_explanation(
        query=payload.message,
        current_observation=obs,
        current_forecast=forecast,
        metrics=metrics
    )

# Mount frontend production build if available
import os
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

DIST_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "frontend", "dist"))
if os.path.exists(DIST_DIR):
    assets_dir = os.path.join(DIST_DIR, "assets")
    if os.path.exists(assets_dir):
        app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")

    @app.get("/app", include_in_schema=False)
    @app.get("/app/{full_path:path}", include_in_schema=False)
    async def serve_spa(full_path: str = ""):
        return FileResponse(os.path.join(DIST_DIR, "index.html"))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.app.main:app", host="0.0.0.0", port=8000, reload=True)
