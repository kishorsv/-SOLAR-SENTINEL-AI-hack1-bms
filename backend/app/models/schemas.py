"""
Pydantic Schemas for SOLAR SENTINEL AI API
"""

from typing import List, Optional, Dict, Any
from datetime import datetime
from pydantic import BaseModel, Field

class Observation(BaseModel):
    id: Optional[int] = None
    observed_at: datetime
    satellite: str = "GOES-16"
    xrs_a: float = Field(..., description="Short wavelength 0.05-0.4 nm flux (W/m^2)")
    xrs_b: float = Field(..., description="Primary wavelength 0.1-0.8 nm flux (W/m^2)")
    flare_class: str = Field(..., description="Calculated GOES flare class e.g. C2.4, M1.0")
    source: str = "NOAA SWPC GOES Primary"
    quality_flag: str = "good"

class FlareEvent(BaseModel):
    id: Optional[int] = None
    external_id: Optional[str] = None
    start_time: datetime
    peak_time: Optional[datetime] = None
    end_time: Optional[datetime] = None
    flare_class: str
    peak_flux: Optional[float] = None
    active_region_num: Optional[str] = None
    source: str = "NASA DONKI"

class FeatureContributions(BaseModel):
    max_flux_24h: float
    flux_growth_rate: float
    flux_volatility: float
    time_since_m_flare: float
    flare_count_24h: float
    xrsa_xrsb_ratio: float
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
    feature_contributions: Optional[Dict[str, Any]] = None
    raw_probability: Optional[float] = None
    persistence_baseline_probability: Optional[float] = None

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
    confusion_matrix: Dict[str, int]
    calibration_curve: List[Dict[str, float]]
    roc_auc: Optional[float] = None
    pr_auc: Optional[float] = None

class SolarAlert(BaseModel):
    id: Optional[int] = None
    alert_type: str
    severity: str  # 'INFO', 'MODERATE', 'ELEVATED', 'CRITICAL'
    message: str
    event_time: datetime
    acknowledged: bool = False

class DataObservatoryHealth(BaseModel):
    status: str
    noaa_goes_api: Dict[str, Any]
    nasa_donki_api: Dict[str, Any]
    ml_model_service: Dict[str, Any]
    database: Dict[str, Any]
    last_sync_timestamp: Optional[datetime]
    total_cached_observations: int
    total_recorded_events: int

class AssistantQuery(BaseModel):
    message: str
    context_level: str = "full"

class AssistantResponse(BaseModel):
    response: str
    sources_used: List[str]
    current_context: Dict[str, Any]
