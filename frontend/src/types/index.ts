export type RiskLevel = 'QUIET' | 'LOW' | 'MODERATE' | 'ELEVATED' | 'HIGH';

export interface Observation {
  observed_at: string;
  satellite: string;
  xrs_a: number;
  xrs_b: number;
  flare_class: string;
  source: string;
  quality_flag: string;
}

export interface FlareEvent {
  external_id: string;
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

export interface ForecastPrediction {
  forecast_horizon_hours: number;
  target: string;
  probability: number;
  raw_probability?: number;
  persistence_baseline_probability?: number;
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
  feature_importances: Record<string, number>;
}

export interface SolarAlert {
  id: number;
  alert_type: string;
  severity: 'INFO' | 'MODERATE' | 'ELEVATED' | 'CRITICAL';
  message: string;
  event_time: string;
  acknowledged: boolean;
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
}
