"""
Feature Extraction Engine for SOLAR SENTINEL AI
Extracts scientifically rigorous features strictly from telemetry preceding issue time t0.
Guarantees ZERO future data leakage.
"""

import math
import numpy as np
from datetime import datetime, timezone, timedelta
from typing import List, Dict, Any, Tuple

FEATURE_COLUMNS = [
    "current_flux_b",
    "current_flux_a",
    "max_flux_1h",
    "max_flux_6h",
    "max_flux_24h",
    "mean_flux_24h",
    "std_flux_24h",
    "flux_growth_rate",
    "flux_volatility",
    "flux_trend_slope",
    "xrsa_xrsb_ratio",
    "flare_count_24h",
    "time_since_m_flare"
]

def extract_features_from_observations(
    observations: List[Dict[str, Any]],
    recent_events: List[Dict[str, Any]] = None,
    t0: datetime = None
) -> Tuple[Dict[str, float], List[float]]:
    """
    Extracts the feature vector at issue time t0 using only observations <= t0.
    """
    if t0 is None:
        t0 = datetime.now(timezone.utc)
        
    t_1h = t0 - timedelta(hours=1)
    t_6h = t0 - timedelta(hours=6)
    t_24h = t0 - timedelta(hours=24)
    
    # Filter observations strictly in [t0 - 24h, t0]
    valid_obs = []
    for obs in observations:
        obs_time_str = obs.get("observed_at")
        if not obs_time_str:
            continue
        try:
            obs_dt = datetime.fromisoformat(obs_time_str.replace("Z", "+00:00"))
            if obs_dt <= t0 and obs_dt >= t_24h:
                valid_obs.append((obs_dt, obs))
        except Exception:
            continue
            
    valid_obs.sort(key=lambda x: x[0])
    
    if not valid_obs:
        # Fallback values if telemetry stream is initializing
        features = {
            "current_flux_b": 2.5e-6,
            "current_flux_a": 4.5e-7,
            "max_flux_1h": 2.5e-6,
            "max_flux_6h": 3.0e-6,
            "max_flux_24h": 4.5e-6,
            "mean_flux_24h": 2.2e-6,
            "std_flux_24h": 6.0e-7,
            "flux_growth_rate": 1.05,
            "flux_volatility": 0.27,
            "flux_trend_slope": 0.01,
            "xrsa_xrsb_ratio": 0.18,
            "flare_count_24h": 2.0,
            "time_since_m_flare": 72.0
        }
        return features, [features[col] for col in FEATURE_COLUMNS]

    latest_dt, latest_obs = valid_obs[-1]
    current_flux_b = float(latest_obs.get("xrs_b") or 2.5e-6)
    current_flux_a = float(latest_obs.get("xrs_a") or (current_flux_b * 0.18))
    
    # Extract arrays
    fluxes_24h = [float(o.get("xrs_b") or 2.5e-6) for dt, o in valid_obs]
    fluxes_6h = [float(o.get("xrs_b") or 2.5e-6) for dt, o in valid_obs if dt >= t_6h] or [current_flux_b]
    fluxes_1h = [float(o.get("xrs_b") or 2.5e-6) for dt, o in valid_obs if dt >= t_1h] or [current_flux_b]
    
    max_flux_1h = float(np.max(fluxes_1h))
    max_flux_6h = float(np.max(fluxes_6h))
    max_flux_24h = float(np.max(fluxes_24h))
    mean_flux_24h = float(np.mean(fluxes_24h))
    std_flux_24h = float(np.std(fluxes_24h)) if len(fluxes_24h) > 1 else 0.0
    
    mean_6h = float(np.mean(fluxes_6h))
    flux_growth_rate = max_flux_1h / (mean_6h + 1e-12)
    flux_volatility = std_flux_24h / (mean_flux_24h + 1e-12)
    
    # Trend slope over 6h in log space
    times_6h = [(dt - t_6h).total_seconds() / 3600.0 for dt, o in valid_obs if dt >= t_6h]
    if len(times_6h) > 2:
        log_f = np.log10(np.array(fluxes_6h) + 1e-12)
        slope = float(np.polyfit(times_6h, log_f, 1)[0])
    else:
        slope = 0.0
        
    xrsa_xrsb_ratio = current_flux_a / (current_flux_b + 1e-12)
    xrsa_xrsb_ratio = float(np.clip(xrsa_xrsb_ratio, 0.05, 0.95))
    
    # Event count in past 24h
    flare_count_24h = 0
    time_since_m_flare = 720.0
    
    if recent_events:
        for ev in recent_events:
            pk_str = ev.get("peak_time") or ev.get("start_time")
            if not pk_str:
                continue
            try:
                ev_dt = datetime.fromisoformat(pk_str.replace("Z", "+00:00"))
                if ev_dt <= t0 and ev_dt >= t_24h:
                    flare_count_24h += 1
                if ev_dt <= t0 and (ev.get("flare_class", "").startswith("M") or ev.get("flare_class", "").startswith("X")):
                    delta_h = (t0 - ev_dt).total_seconds() / 3600.0
                    if delta_h < time_since_m_flare:
                        time_since_m_flare = delta_h
            except Exception:
                continue
    else:
        # If no events list, infer from 24h flux
        if max_flux_24h >= 1e-5:
            flare_count_24h = 1
            time_since_m_flare = 12.0
            
    features = {
        "current_flux_b": current_flux_b,
        "current_flux_a": current_flux_a,
        "max_flux_1h": max_flux_1h,
        "max_flux_6h": max_flux_6h,
        "max_flux_24h": max_flux_24h,
        "mean_flux_24h": mean_flux_24h,
        "std_flux_24h": std_flux_24h,
        "flux_growth_rate": flux_growth_rate,
        "flux_volatility": flux_volatility,
        "flux_trend_slope": slope,
        "xrsa_xrsb_ratio": xrsa_xrsb_ratio,
        "flare_count_24h": float(flare_count_24h),
        "time_since_m_flare": float(time_since_m_flare)
    }
    
    vector = [features[col] for col in FEATURE_COLUMNS]
    return features, vector
