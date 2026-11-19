export type RiskLevel = 'QUIET' | 'LOW' | 'MODERATE' | 'ELEVATED' | 'HIGH';

export interface Observation {
  id?: number;
  observed_at: string;
  satellite: string;
  xrs_a: number;
  xrs_b: number;
  flare_class: string;
  source: string;
  quality_flag: string;
}

export interface SolarWindTelemetry {
  timestamp: string;
  speed_km_s: number;
  density_p_cm3: number;
  temperature_k: number;
  imf_bz_nt: number;
  imf_bt_nt: number;
  status: string;
  source: string;
}

export interface GeomagneticStatus {
  timestamp: string;
  kp_index: number;
  g_scale: string;
  dst_index_nt: number;
  ap_index: number;
  condition: string;
  source: string;
}

export interface RollingActivityMetrics {
  timestamp: string;
  peak_flux_1h: number;
  peak_flux_6h: number;
  peak_flux_24h: number;
  mean_flux_24h: number;
  flux_growth_rate: number;
  flux_volatility: number;
  rate_of_change_10m: number;
  time_since_last_c_flare_hours: number;
  time_since_last_m_flare_hours: number;
  flares_in_past_24h: number;
  activity_trend: 'RISING' | 'STABLE' | 'DECAYING';
  anomaly_detected: boolean;
  quiescent_baseline: number;
}

export interface FlareEvent {
  external_id: string;
  event_type?: string;
  flare_class: string;
  start_time: string;
  peak_time: string;
  end_time?: string;
  active_region: string;
  source_location?: string;
  instruments?: string[];
  source: string;
  link?: string;
}

export interface CMEEvent {
  external_id: string;
  event_type: string;
  event_time: string;
  speed_km_s: number;
  half_angle_deg: number;
  catalog: string;
  source_location?: string;
  is_earth_directed: boolean;
  source: string;
  link?: string;
}

export interface GeomagneticStormEvent {
  external_id: string;
  event_type: string;
  start_time: string;
  max_kp: number;
  g_scale: string;
  source: string;
  summary: string;
}

export interface ForecastPrediction {
  prediction_id?: string;
  forecast_horizon_hours: number;
  target: string;
  probability: number;
  raw_probability?: number;
  persistence_baseline_probability?: number;
  logistic_regression_probability?: number;
  ensemble_spread?: number;
  risk_level: RiskLevel;
  model_name: string;
  model_version: string;
  issued_at: string;
  valid_until: string;
  input_cutoff: string;
  confidence_score: number;
  data_quality: string;
  calibrated: boolean;
  features?: Record<string, number>;
  feature_contributions?: {
    top_influencing_features: Record<string, number>;
    summary: string;
  };
}

export interface ModelMetrics {
  model_name: string;
  model_version: string;
  evaluation_date: string;
  brier_score: number;
  tss: number;
  precision_score: number;
  recall_score: number;
  f1_score: number;
  calibration_error: number;
  baseline_brier: number;
  baseline_tss: number;
  improvement_brier_pct: number;
  test_samples: number;
  train_samples: number;
  val_samples: number;
  test_period: string;
  operational_threshold: number;
  confusion_matrix: {
    true_negatives: number;
    false_positives: number;
    false_negatives: number;
    true_positives: number;
  };
  calibration_curve: Array<{
    predicted_prob: number;
    observed_frequency: number;
  }>;
  roc_auc: number;
  pr_auc: number;
  feature_importances?: Record<string, number>;
}

export interface SectorImpactRisk {
  sector_id: string;
  name: string;
  risk_level: 'NOMINAL' | 'WATCH' | 'ELEVATED' | 'HIGH' | 'SEVERE';
  score: number;
  impact_mechanism: string;
  physical_driver: string;
  supporting_observations: string;
  severity_assumptions: string;
  uncertainty_level: string;
  monitoring_recommendations: string[];
  affected_systems: string[];
}

export interface DigitalTwinScenario {
  scenario_id: string;
  title: string;
  category: 'M_FLARE' | 'X_FLARE' | 'CME_IMPACT' | 'GEOMAGNETIC_STORM' | 'CUSTOM';
  is_simulation: boolean;
  assumed_flare_class: string;
  assumed_kp: number;
  assumed_solar_wind_speed: number;
  assumed_imf_bz: number;
  description: string;
  physical_mechanism: string;
  known_physics: string[];
  unknowns_and_uncertainties: string[];
  required_data_sources: string[];
  sector_impacts: SectorImpactRisk[];
  recommended_mitigations: string[];
  overall_risk?: string;
  overall_score?: number;
}

export interface GlobalMapGeoData {
  timestamp: string;
  is_simulation: boolean;
  subsolar_latitude: number;
  subsolar_longitude: number;
  sunlit_absorption_db: number;
  max_d_rap_frequency_mhz: number;
  auroral_oval_lat_min: number;
  auroral_oval_lat_max: number;
  satellites_exposed_count: number;
  high_risk_aviation_routes: string[];
  geo_hotspots: Array<{
    id: string;
    name: string;
    latitude: number;
    longitude: number;
    type: string;
    severity: string;
    description: string;
  }>;
}

export interface PredictionAuditRecord {
  prediction_id: string;
  issued_at: string;
  valid_until: string;
  horizon_hours: number;
  predicted_probability: number;
  raw_probability: number;
  baseline_probability: number;
  risk_level: string;
  model_name: string;
  model_version: string;
  input_feature_snapshot: Record<string, number>;
  verification_status: 'PENDING' | 'VERIFIED_NEGATIVE' | 'VERIFIED_POSITIVE';
  actual_flare_occurred?: boolean | null;
  actual_max_flux?: number | null;
  actual_max_flare_class?: string | null;
  brier_loss?: number | null;
  verification_notes?: string;
}

export interface SolarAlert {
  id: number;
  alert_type: string;
  severity: 'INFO' | 'WATCH' | 'MODERATE' | 'ELEVATED' | 'HIGH' | 'CRITICAL';
  message: string;
  event_time: string;
  acknowledged: boolean;
  source?: string;
  mitigation_action?: string;
}

export interface DataObservatoryHealth {
  status: string;
  noaa_goes_api: {
    status: string;
    last_successful_fetch?: string;
    latency_ms: number;
    cached_points: number;
    satellite: string;
    last_error?: string;
  };
  noaa_solar_wind_api?: {
    status: string;
    speed_km_s?: number;
    source?: string;
  };
  nasa_donki_api: {
    status: string;
    last_successful_fetch?: string;
    recorded_events: number;
    endpoint: string;
    last_error?: string;
  };
  ml_model_service: {
    status: string;
    model_name: string;
    model_version: string;
    calibrated: boolean;
  };
  database: {
    status: string;
    url_configured: boolean;
    cached_observations: number;
    cached_predictions: number;
    sync_records_count: number;
  };
  last_sync_timestamp: string;
  total_cached_observations: number;
  total_recorded_events: number;
  system_latency_ms?: number;
}
