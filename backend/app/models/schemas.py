"""
Pydantic Schemas for SOLAR SENTINEL AI API
STARFORGE SW-2 & Advanced Space Weather Intelligence Platform
"""

from typing import List, Optional, Dict, Any, Union
from datetime import datetime
from pydantic import BaseModel, Field

class Observation(BaseModel):
    id: Optional[int] = None
    observed_at: datetime
    satellite: str = "GOES-16"
    xrs_a: float = Field(..., description="Short wavelength 0.05-0.4 nm flux (W/m^2)")
    xrs_b: float = Field(..., description="Primary wavelength 0.1-0.8 nm flux (W/m^2)")
    flare_class: str = Field(..., description="Calculated GOES flare class e.g. C2.4, M1.0, X1.8")
    source: str = "NOAA SWPC GOES Primary"
    quality_flag: str = "good"

class SolarWindTelemetry(BaseModel):
    timestamp: datetime
    speed_km_s: float = Field(..., description="Solar wind bulk speed in km/s (nominal ~350-450 km/s, storm >600 km/s)")
    density_p_cm3: float = Field(..., description="Proton density in protons/cm^3")
    temperature_k: float = Field(..., description="Proton plasma temperature in Kelvin")
    imf_bz_nt: float = Field(..., description="Interplanetary Magnetic Field Bz component in nT (negative Bz triggers magnetic reconnection)")
    imf_bt_nt: float = Field(..., description="Total IMF magnitude in nT")
    status: str = "nominal"
    source: str = "DSCOVR / NOAA SWPC Real-Time Solar Wind"

class GeomagneticStatus(BaseModel):
    timestamp: datetime
    kp_index: float = Field(..., description="Planetary K-index (0 to 9)")
    g_scale: str = Field(..., description="NOAA Geomagnetic Storm Scale: G0 (Quiet) to G5 (Extreme)")
    dst_index_nt: float = Field(..., description="Disturbance Storm Time index in nT")
    ap_index: int = Field(..., description="Equivalent daily amplitude index")
    condition: str = "QUIET" # QUIET, UNSETTLED, ACTIVE, MINOR_STORM, MAJOR_STORM, SEVERE_STORM
    source: str = "NOAA SWPC / GFZ Potsdam"

class RollingActivityMetrics(BaseModel):
    timestamp: datetime
    peak_flux_1h: float
    peak_flux_6h: float
    peak_flux_24h: float
    mean_flux_24h: float
    flux_growth_rate: float
    flux_volatility: float
    rate_of_change_10m: float
    time_since_last_c_flare_hours: float
    time_since_last_m_flare_hours: float
    flares_in_past_24h: int
    activity_trend: str # RISING, STABLE, DECAYING
    anomaly_detected: bool
    quiescent_baseline: float

class FlareEvent(BaseModel):
    id: Optional[int] = None
    external_id: Optional[str] = None
    event_type: str = "FLARE" # FLARE, CME, GST
    start_time: datetime
    peak_time: Optional[datetime] = None
    end_time: Optional[datetime] = None
    flare_class: str
    peak_flux: Optional[float] = None
    active_region: Optional[str] = None
    source_location: Optional[str] = None
    instruments: Optional[List[str]] = None
    source: str = "NASA DONKI"
    link: Optional[str] = None
    note: Optional[str] = None

class CMEEvent(BaseModel):
    external_id: str
    event_time: datetime
    speed_km_s: float
    half_angle_deg: float
    catalog: str
    source_location: Optional[str] = None
    associated_flare_id: Optional[str] = None
    is_earth_directed: bool = False
    estimated_arrival_time: Optional[datetime] = None
    source: str = "NASA DONKI / SOHO LASCO"

class GeomagneticStormEvent(BaseModel):
    external_id: str
    start_time: datetime
    max_kp: float
    g_scale: str
    source: str = "NASA DONKI / NOAA"
    summary: str

class ForecastPrediction(BaseModel):
    forecast_horizon_hours: int = 24
    target: str = "M_CLASS_OR_STRONGER"
    probability: float = Field(..., ge=0.0, le=1.0, description="Calibrated 24h M+ flare probability")
    risk_level: str = Field(..., description="Project-defined risk tier: QUIET, LOW, MODERATE, ELEVATED, HIGH")
    model_name: str
    model_version: str
    issued_at: datetime
    valid_until: datetime
    input_cutoff: datetime
    confidence_score: float = Field(0.95, description="Model certainty/uncertainty metric")
    data_quality: str = "verified"
    calibrated: bool = True
    features: Optional[Dict[str, float]] = None
    feature_contributions: Optional[Dict[str, Any]] = None
    raw_probability: Optional[float] = None
    persistence_baseline_probability: Optional[float] = None
    logistic_regression_probability: Optional[float] = None
    ensemble_spread: Optional[float] = None

class ModelMetrics(BaseModel):
    model_name: str
    model_version: str
    evaluation_date: datetime
    brier_score: float = Field(..., description="Brier Score (lower is better, range [0, 1])")
    tss: float = Field(..., description="True Skill Statistic (TPR - FPR, range [-1, 1], higher is better)")
    precision_score: float
    recall_score: float
    f1_score: float
    calibration_error: float = Field(..., description="Expected Calibration Error (ECE)")
    baseline_brier: float = Field(..., description="Persistence Baseline Brier Score")
    baseline_tss: float = Field(..., description="Persistence Baseline TSS")
    improvement_brier_pct: float = Field(..., description="Percentage improvement over persistence baseline")
    test_samples: int
    train_samples: int
    val_samples: int
    test_period: str
    operational_threshold: float = 0.35
    confusion_matrix: Dict[str, int]
    calibration_curve: List[Dict[str, float]]
    roc_auc: Optional[float] = None
    pr_auc: Optional[float] = None
    feature_importances: Optional[Dict[str, float]] = None

class SectorImpactRisk(BaseModel):
    sector_id: str
    name: str
    risk_level: str # NOMINAL, WATCH, ELEVATED, HIGH, SEVERE
    score: int # 0 to 100
    impact_mechanism: str
    physical_driver: str
    supporting_observations: str
    severity_assumptions: str
    uncertainty_level: str # LOW, MEDIUM, HIGH
    monitoring_recommendations: List[str]
    affected_systems: List[str]

class DigitalTwinScenario(BaseModel):
    scenario_id: str
    title: str
    category: str # M_FLARE, X_FLARE, CME_IMPACT, GEOMAGNETIC_STORM, CUSTOM
    is_simulation: bool = True
    assumed_flare_class: str
    assumed_kp: float
    assumed_solar_wind_speed: float
    assumed_imf_bz: float
    description: str
    physical_mechanism: str
    known_physics: List[str]
    unknowns_and_uncertainties: List[str]
    required_data_sources: List[str]
    sector_impacts: List[SectorImpactRisk]
    recommended_mitigations: List[str]

class GlobalMapGeoData(BaseModel):
    timestamp: datetime
    is_simulation: bool
    subsolar_latitude: float
    subsolar_longitude: float
    sunlit_absorption_db: float
    max_d_rap_frequency_mhz: float
    auroral_oval_lat_min: float
    auroral_oval_lat_max: float
    satellites_exposed_count: int
    high_risk_aviation_routes: List[str]
    geo_hotspots: List[Dict[str, Any]]

class PredictionAuditRecord(BaseModel):
    prediction_id: str
    issued_at: datetime
    valid_until: datetime
    horizon_hours: int = 24
    predicted_probability: float
    raw_probability: float
    baseline_probability: float
    risk_level: str
    model_name: str
    model_version: str
    input_feature_snapshot: Dict[str, float]
    verification_status: str # PENDING, VERIFIED_NEGATIVE, VERIFIED_POSITIVE
    actual_flare_occurred: Optional[bool] = None
    actual_max_flux: Optional[float] = None
    actual_max_flare_class: Optional[str] = None
    brier_loss: Optional[float] = None
    verification_notes: Optional[str] = None

class SolarAlert(BaseModel):
    id: Optional[int] = None
    alert_type: str
    severity: str  # 'INFO', 'WATCH', 'ELEVATED', 'HIGH', 'CRITICAL'
    message: str
    event_time: datetime
    acknowledged: bool = False
    source: str = "SOLAR SENTINEL AI Engine"
    mitigation_action: Optional[str] = None

class DataObservatoryHealth(BaseModel):
    status: str
    noaa_goes_api: Dict[str, Any]
    noaa_solar_wind_api: Dict[str, Any]
    nasa_donki_api: Dict[str, Any]
    ml_model_service: Dict[str, Any]
    database: Dict[str, Any]
    last_sync_timestamp: Optional[datetime]
    total_cached_observations: int
    total_recorded_events: int
    system_latency_ms: float

class AssistantQuery(BaseModel):
    message: str
    context_level: str = "full"

class AssistantResponse(BaseModel):
    response: str
    generated_at: datetime
    telemetry_snapshot: Dict[str, Any]
    confidence_rationale: str
    suggested_actions: List[str]
