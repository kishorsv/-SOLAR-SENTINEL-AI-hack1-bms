"""
SOLAR SENTINEL AI - FastAPI Machine Learning & Space Weather Backend
STARFORGE Software Track SW-2: Solar Flare Probability Forecaster
Operational Space Weather Intelligence & Multi-Sector Impact Platform
Production Hardened for 1,000+ Concurrent Users
"""

import os
import logging
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from typing import List, Dict, Any, Optional
from fastapi import FastAPI, HTTPException, Query, BackgroundTasks, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, JSONResponse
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
    AssistantResponse,
    SolarWindTelemetry,
    GeomagneticStatus,
    RollingActivityMetrics,
    SectorImpactRisk,
    DigitalTwinScenario,
    GlobalMapGeoData,
    PredictionAuditRecord
)
from backend.app.services.noaa_service import noaa_service
from backend.app.services.nasa_service import nasa_service
from backend.app.services.ml_service import ml_service
from backend.app.services.alert_service import alert_service
from backend.app.services.assistant_service import assistant_service
from backend.app.services.supabase_service import supabase_service
from backend.app.services.impact_service import impact_service
from backend.app.services.cache_service import shared_cache
from backend.app.services.rate_limiter import RateLimitMiddleware
from backend.app.services.logging_middleware import StructuredLoggingMiddleware

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("solar_sentinel.api")

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Graceful startup and shutdown lifecycle management."""
    logger.info("Starting SOLAR SENTINEL AI Production Engine...")
    logger.info(f"Environment: {settings.ENVIRONMENT} | Port: {settings.PORT} | ML Loaded: {ml_service.is_loaded}")
    # Warm up caches and verify local database
    try:
        noaa_service.fetch_live_xrays()
        nasa_service.fetch_solar_flares()
        logger.info("Observation and event buffers initialized.")
    except Exception as e:
        logger.warning(f"Startup data warm-up warning: {e}")
    yield
    logger.info("Shutting down SOLAR SENTINEL AI gracefully...")

app = FastAPI(
    title="SOLAR SENTINEL AI API",
    description="Operational Space Weather Intelligence & Solar Flare Probability Forecaster (STARFORGE SW-2)",
    version="2.0.0",
    lifespan=lifespan
)

# 1. Structured Logging Middleware (X-Request-ID and latency)
app.add_middleware(StructuredLoggingMiddleware)

# 2. Rate Limiting Middleware (Sliding window per IP)
app.add_middleware(RateLimitMiddleware)

# 3. Environment-aware CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
    expose_headers=["X-Request-ID", "X-Response-Time-Ms", "Retry-After"]
)

DIST_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "frontend", "dist"))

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
        "version": "2.0.0",
        "status": "operational",
        "docs": "/docs"
    }

# ----------------------------------------------------
# ORCHESTRATOR HEALTH, READINESS & LIVENESS PROBES
# ----------------------------------------------------

@app.get("/live", tags=["Health"])
@app.get("/api/live", tags=["Health"])
def liveness_probe():
    """Liveness probe for Kubernetes / cloud container health checking."""
    return {"status": "alive", "timestamp": datetime.now(timezone.utc).isoformat()}

@app.get("/ready", tags=["Health"])
@app.get("/api/ready", tags=["Health"])
def readiness_probe():
    """Readiness probe: validates ML artifacts and persistence engine."""
    if not ml_service.is_loaded:
        raise HTTPException(status_code=503, detail="ML model artifacts not ready")
    db_status = supabase_service.get_health_status()
    if db_status.get("status") != "healthy":
        raise HTTPException(status_code=503, detail="Database persistence degraded")
    return {"status": "ready", "ml_model": "loaded", "database": "healthy"}

@app.get("/health", response_model=DataObservatoryHealth, tags=["Health"])
@app.get("/api/health", response_model=DataObservatoryHealth, tags=["Health"])
def get_health():
    """Returns complete data observatory health status across NOAA, NASA, ML, and Database."""
    def _compute_health():
        latest_obs = noaa_service.fetch_live_xrays()
        noaa_health = noaa_service.get_health_status()
        nasa_health = nasa_service.get_health_status()
        db_health = supabase_service.get_health_status()
        sw = noaa_service.get_solar_wind_telemetry()
        cache_stats = shared_cache.get_stats()
        
        return {
            "status": "healthy" if ml_service.is_loaded else "degraded",
            "noaa_goes_api": noaa_health,
            "noaa_solar_wind_api": {
                "status": "healthy" if sw else "degraded",
                "speed_km_s": sw.get("speed_km_s"),
                "source": sw.get("source")
            },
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
            "total_recorded_events": nasa_health["recorded_events"],
            "system_latency_ms": round(noaa_health.get("latency_ms", 45.0), 1)
        }

    return shared_cache.get_or_compute("observatory_health", _compute_health, ttl_seconds=10)

@app.get("/diagnostics", tags=["Health"])
@app.get("/api/diagnostics", tags=["Health"])
def get_diagnostics():
    """Safe system diagnostics without exposing secrets."""
    safe_config = settings.get_safe_diagnostics()
    cache_stats = shared_cache.get_stats()
    db_stats = supabase_service.get_health_status()
    return {
        "configuration": safe_config,
        "cache": cache_stats,
        "database": db_stats,
        "server_time_utc": datetime.now(timezone.utc).isoformat()
    }

# ----------------------------------------------------
# OBSERVATIONAL DATA & TELEMETRY ENDPOINTS
# ----------------------------------------------------

@app.get("/observations/latest", tags=["Observations"])
@app.get("/api/observations/latest", tags=["Observations"])
def get_latest_observation():
    """Returns latest real-time GOES X-ray observation with calculated flare class."""
    return shared_cache.get_or_compute(
        "latest_observation",
        noaa_service.get_latest_observation,
        ttl_seconds=settings.CACHE_TTL_OBSERVATIONS_SEC
    )

@app.get("/observations/history", tags=["Observations"])
@app.get("/api/observations/history", tags=["Observations"])
def get_observation_history(
    hours: int = Query(24, description="Hours of historical observations (1, 6, 24, 72, 168)"),
    satellite: Optional[str] = Query(None, description="Filter by satellite e.g. GOES-16")
):
    """Returns historical observations for real-time charts and telemetry inspection."""
    cache_key = f"obs_history_{hours}_{satellite or 'all'}"
    def _fetch_history():
        days = 3 if hours > 24 else 1
        obs = noaa_service.fetch_live_xrays(days=days)
        if satellite:
            obs = [o for o in obs if o.get("satellite") == satellite]
        return obs

    return shared_cache.get_or_compute(cache_key, _fetch_history, ttl_seconds=settings.CACHE_TTL_OBSERVATIONS_SEC)

@app.get("/solar/activity", response_model=RollingActivityMetrics, tags=["Observations"])
@app.get("/api/solar/activity", response_model=RollingActivityMetrics, tags=["Observations"])
def get_solar_activity_metrics():
    """Solar Activity Intelligence Engine: rolling metrics and anomaly flags."""
    return shared_cache.get_or_compute(
        "rolling_activity_metrics",
        noaa_service.get_rolling_activity_metrics,
        ttl_seconds=settings.CACHE_TTL_OBSERVATIONS_SEC
    )

@app.get("/space-weather/solar-wind", response_model=SolarWindTelemetry, tags=["Observations"])
@app.get("/api/space-weather/solar-wind", response_model=SolarWindTelemetry, tags=["Observations"])
def get_solar_wind():
    """Returns real-time DSCOVR/ACE solar wind plasma telemetry."""
    return shared_cache.get_or_compute(
        "solar_wind_telemetry",
        noaa_service.get_solar_wind_telemetry,
        ttl_seconds=settings.CACHE_TTL_SOLAR_WIND_SEC
    )

@app.get("/space-weather/geomagnetic", response_model=GeomagneticStatus, tags=["Observations"])
@app.get("/api/space-weather/geomagnetic", response_model=GeomagneticStatus, tags=["Observations"])
def get_geomagnetic_status():
    """Returns real-time Planetary K-index (Kp) and NOAA G-scale."""
    return shared_cache.get_or_compute(
        "geomagnetic_status",
        noaa_service.get_geomagnetic_status,
        ttl_seconds=settings.CACHE_TTL_GEOMAGNETIC_SEC
    )

# ----------------------------------------------------
# SPACE WEATHER EVENT CATALOGUES
# ----------------------------------------------------

@app.get("/events/recent", tags=["Events"])
@app.get("/api/events/recent", tags=["Events"])
def get_recent_flare_events(
    start_date: Optional[str] = Query(None, description="Start date (YYYY-MM-DD)"),
    end_date: Optional[str] = Query(None, description="End date (YYYY-MM-DD)"),
    min_class: Optional[str] = Query(None, description="Minimum flare class filter e.g. 'M', 'X'")
):
    """Returns NASA DONKI / NOAA solar flare event catalogue."""
    cache_key = f"events_flares_{start_date}_{end_date}_{min_class}"
    def _fetch_flares():
        events = nasa_service.fetch_solar_flares(start_date=start_date, end_date=end_date)
        if min_class:
            mc = min_class.upper()
            events = [e for e in events if e.get("flare_class", "").startswith(mc)]
        return events

    return shared_cache.get_or_compute(cache_key, _fetch_flares, ttl_seconds=settings.CACHE_TTL_EVENTS_SEC)

@app.get("/events/all", tags=["Events"])
@app.get("/api/events/all", tags=["Events"])
def get_all_space_weather_events():
    """Returns comprehensive space-weather event catalog: Flares, CMEs, and Geomagnetic Storms."""
    def _fetch_all():
        flares = nasa_service.fetch_solar_flares()
        cmes = nasa_service.fetch_cmes()
        gsts = nasa_service.fetch_geomagnetic_storms()
        return {
            "flares": flares,
            "cmes": cmes,
            "geomagnetic_storms": gsts,
            "total_events": len(flares) + len(cmes) + len(gsts)
        }

    return shared_cache.get_or_compute("all_space_events", _fetch_all, ttl_seconds=settings.CACHE_TTL_EVENTS_SEC)

# ----------------------------------------------------
# 24-HOUR PROBABILISTIC FLARE FORECASTING
# ----------------------------------------------------

def _compute_operational_forecast() -> ForecastPrediction:
    """Internal single-flight computation for 24h calibrated forecast."""
    obs = noaa_service.fetch_live_xrays()
    events = nasa_service.fetch_solar_flares()
    forecast = ml_service.predict_24h_flare_probability(
        observations=obs,
        recent_events=events
    )
    latest_obs = noaa_service.get_latest_observation()
    geo = noaa_service.get_geomagnetic_status()
    alert_service.evaluate_and_generate_alerts(latest_obs, forecast, geomagnetic=geo)
    supabase_service.save_prediction(forecast)
    return forecast

@app.get("/forecast/current", response_model=ForecastPrediction, tags=["Forecasting"])
@app.get("/api/forecast/current", response_model=ForecastPrediction, tags=["Forecasting"])
def get_current_forecast():
    """
    Returns current genuine 24-hour calibrated M-class or stronger flare forecast.
    Uses SingleFlight deduplication to protect CPU and external APIs under 1,000+ users.
    """
    return shared_cache.get_or_compute(
        "current_operational_forecast",
        _compute_operational_forecast,
        ttl_seconds=settings.CACHE_TTL_FORECAST_SEC
    )

@app.post("/forecast/run", response_model=ForecastPrediction, tags=["Forecasting"])
@app.post("/api/forecast/run", response_model=ForecastPrediction, tags=["Forecasting"])
def run_forecast_on_demand():
    """Triggers an immediate fresh forecast computation, updating the shared cache."""
    fresh_forecast = _compute_operational_forecast()
    shared_cache.set("current_operational_forecast", fresh_forecast, settings.CACHE_TTL_FORECAST_SEC)
    return fresh_forecast

@app.get("/forecast/history", tags=["Forecasting"])
@app.get("/api/forecast/history", tags=["Forecasting"])
def get_forecast_history():
    """Returns forecast issuance history for trend analysis."""
    # First check database for persisted history
    db_history = supabase_service.get_recent_predictions(limit=25)
    if db_history and len(db_history) >= 5:
        return db_history
    return ml_service.get_forecast_history()

@app.get("/forecast/audit", response_model=List[PredictionAuditRecord], tags=["Forecasting"])
@app.get("/api/forecast/audit", response_model=List[PredictionAuditRecord], tags=["Forecasting"])
def get_prediction_audit_trail():
    """Returns prediction audit log comparing prior forecasts with verified actual outcomes and Brier loss."""
    return ml_service.get_prediction_audit_trail()

# ----------------------------------------------------
# MULTI-SECTOR IMPACT RISK & DIGITAL TWIN
# ----------------------------------------------------

@app.get("/impact/assessment", response_model=List[SectorImpactRisk], tags=["Impact Risk"])
@app.get("/api/impact/assessment", response_model=List[SectorImpactRisk], tags=["Impact Risk"])
def get_sector_impact_assessment():
    """Impact Risk Engine: Evaluates operational risks across 5 critical modern infrastructure sectors."""
    def _compute_impact():
        latest_obs = noaa_service.get_latest_observation()
        forecast = get_current_forecast()
        sw = noaa_service.get_solar_wind_telemetry()
        geo = noaa_service.get_geomagnetic_status()
        
        return impact_service.evaluate_live_sector_risks(
            latest_observation=latest_obs,
            latest_forecast=forecast,
            solar_wind=sw,
            geomagnetic=geo
        )

    return shared_cache.get_or_compute("sector_impact_assessment", _compute_impact, ttl_seconds=settings.CACHE_TTL_FORECAST_SEC)

@app.get("/impact/scenarios", response_model=List[DigitalTwinScenario], tags=["Digital Twin"])
@app.get("/api/impact/scenarios", response_model=List[DigitalTwinScenario], tags=["Digital Twin"])
def get_digital_twin_scenarios():
    """Space Impact Digital Twin: Returns pre-calibrated scenario definitions."""
    return impact_service.get_digital_twin_scenarios()

class CustomSimulationRequest(BaseModel):
    flare_class: str = "M5.0"
    kp_index: float = 4.0
    solar_wind_speed: float = 500.0
    imf_bz: float = -5.0

@app.post("/impact/simulate", tags=["Digital Twin"])
@app.post("/api/impact/simulate", tags=["Digital Twin"])
def run_custom_impact_simulation(req: CustomSimulationRequest):
    """Space Impact Digital Twin Simulator: Runs interactive simulation for user parameters."""
    return impact_service.simulate_custom_scenario(
        flare_class=req.flare_class,
        kp_index=req.kp_index,
        solar_wind_speed=req.solar_wind_speed,
        imf_bz=req.imf_bz
    )

@app.get("/impact/map-layers", response_model=GlobalMapGeoData, tags=["Digital Twin"])
@app.get("/api/impact/map-layers", response_model=GlobalMapGeoData, tags=["Digital Twin"])
def get_global_map_layers(
    is_simulation: bool = Query(False),
    sim_flare_class: Optional[str] = Query(None),
    sim_kp: Optional[float] = Query(None)
):
    """Global Impact Map Data: subsolar point, D-RAP sunlit zone, auroral oval, and hotspots."""
    latest_obs = noaa_service.get_latest_observation()
    geo = noaa_service.get_geomagnetic_status()
    
    is_sim = is_simulation if isinstance(is_simulation, bool) else False
    flare_cl = sim_flare_class if isinstance(sim_flare_class, str) else None
    kp_val = sim_kp if isinstance(sim_kp, (int, float)) else None
    
    return impact_service.get_global_map_geo_data(
        latest_observation=latest_obs,
        geomagnetic=geo,
        is_simulation=is_sim,
        sim_flare_class=flare_cl,
        sim_kp=kp_val
    )

# ----------------------------------------------------
# SCIENTIFIC EVALUATION METRICS
# ----------------------------------------------------

@app.get("/analytics/metrics", response_model=ModelMetrics, tags=["Scientific Analytics"])
@app.get("/api/analytics/metrics", response_model=ModelMetrics, tags=["Scientific Analytics"])
def get_model_metrics():
    """Returns scientific evaluation metrics: Brier score, TSS, and persistence baseline comparison."""
    metrics = ml_service.get_evaluation_metrics()
    if not metrics:
        raise HTTPException(status_code=503, detail="Model evaluation metrics not loaded")
    return metrics

@app.get("/analytics/calibration", tags=["Scientific Analytics"])
@app.get("/api/analytics/calibration", tags=["Scientific Analytics"])
def get_calibration_curve():
    metrics = ml_service.get_evaluation_metrics()
    return {
        "calibration_curve": metrics.get("calibration_curve", []),
        "brier_score": metrics.get("brier_score"),
        "baseline_brier": metrics.get("baseline_brier"),
        "calibration_error": metrics.get("calibration_error")
    }

@app.get("/analytics/feature-importance", tags=["Scientific Analytics"])
@app.get("/api/analytics/feature-importance", tags=["Scientific Analytics"])
def get_feature_importance():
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

# ----------------------------------------------------
# ALERTS & NOTIFICATIONS
# ----------------------------------------------------

@app.get("/alerts", tags=["Alerts"])
@app.get("/api/alerts", tags=["Alerts"])
def get_alerts():
    return alert_service.get_alerts()

@app.post("/alerts/{alert_id}/acknowledge", tags=["Alerts"])
@app.post("/api/alerts/{alert_id}/acknowledge", tags=["Alerts"])
def acknowledge_alert(alert_id: int):
    success = alert_service.acknowledge_alert(alert_id)
    if not success:
        raise HTTPException(status_code=404, detail="Alert not found")
    return {"status": "acknowledged", "alert_id": alert_id}

@app.post("/data/sync", tags=["System"])
@app.post("/api/data/sync", tags=["System"])
def trigger_data_sync(background_tasks: BackgroundTasks):
    def do_sync():
        obs = noaa_service.fetch_live_xrays()
        events = nasa_service.fetch_solar_flares()
        supabase_service.log_sync("NOAA GOES Primary", "manual_sync", len(obs))
        supabase_service.log_sync("NASA DONKI FLR", "manual_sync", len(events))
        # Clear cached observations to force fresh read
        shared_cache.set("latest_observation", None, 0)
        
    background_tasks.add_task(do_sync)
    return {
        "status": "sync_initiated",
        "timestamp": datetime.now(timezone.utc).isoformat()
    }

@app.post("/assistant/chat", response_model=AssistantResponse, tags=["Assistant"])
@app.post("/api/assistant/chat", response_model=AssistantResponse, tags=["Assistant"])
def query_assistant(payload: AssistantQuery):
    obs = noaa_service.get_latest_observation()
    forecast = get_current_forecast()
    metrics = ml_service.get_evaluation_metrics()
    
    return assistant_service.generate_explanation(
        query=payload.message,
        current_observation=obs,
        current_forecast=forecast,
        metrics=metrics
    )

# ----------------------------------------------------
# STATIC ASSETS & SPA ROUTING
# ----------------------------------------------------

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
    uvicorn.run("backend.app.main:app", host=settings.HOST, port=settings.PORT, reload=True)
