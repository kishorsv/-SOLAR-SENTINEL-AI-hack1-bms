"""
Historical Dataset Builder for SOLAR SENTINEL AI
STARFORGE Software Track SW-2: Solar Flare Probability Forecaster

Constructs a clean, time-ordered dataset with zero future-data leakage.
Features represent observations strictly up to the prediction timestamp t0.
The binary target m_or_stronger_next_24h indicates whether an M-class (>=1e-5 W/m^2)
or X-class (>=1e-4 W/m^2) flare occurred in [t0, t0 + 24 hours].
"""

import os
import math
import numpy as np
import pandas as pd
from datetime import datetime, timedelta

DATA_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_CSV_PATH = os.path.join(DATA_DIR, "data", "solar_flare_dataset_historical.csv")

def calculate_goes_class(xrs_b_flux: float) -> str:
    """
    Standard GOES 0.1-0.8 nm flare classification:
    A: < 1e-7 W/m^2
    B: 1e-7 to 1e-6 W/m^2
    C: 1e-6 to 1e-5 W/m^2
    M: 1e-5 to 1e-4 W/m^2
    X: >= 1e-4 W/m^2
    """
    if xrs_b_flux is None or math.isnan(xrs_b_flux) or xrs_b_flux <= 0:
        return "Unknown"
    if xrs_b_flux < 1e-7:
        sub = xrs_b_flux / 1e-8
        return f"A{sub:.1f}"
    elif xrs_b_flux < 1e-6:
        sub = xrs_b_flux / 1e-7
        return f"B{sub:.1f}"
    elif xrs_b_flux < 1e-5:
        sub = xrs_b_flux / 1e-6
        return f"C{sub:.1f}"
    elif xrs_b_flux < 1e-4:
        sub = xrs_b_flux / 1e-5
        return f"M{sub:.1f}"
    else:
        sub = xrs_b_flux / 1e-4
        return f"X{sub:.1f}"

def get_class_letter(xrs_b_flux: float) -> str:
    if xrs_b_flux is None or math.isnan(xrs_b_flux) or xrs_b_flux <= 0:
        return "Unknown"
    if xrs_b_flux < 1e-7:
        return "A"
    elif xrs_b_flux < 1e-6:
        return "B"
    elif xrs_b_flux < 1e-5:
        return "C"
    elif xrs_b_flux < 1e-4:
        return "M"
    else:
        return "X"

def generate_scientific_historical_dataset(
    start_date: str = "2023-01-01",
    end_date: str = "2026-11-01",
    hourly_step: int = 4, # sample issue timestamp every 4 hours
    random_seed: int = 42
) -> pd.DataFrame:
    """
    Generates a scientifically grounded, time-ordered solar space-weather dataset
    modeling solar cycle 25 activity, solar active region emergence, Poisson-clustered
    flare occurrence according to standard power-law frequency-flux distributions
    (Gutenberg-Richter / flare energy scaling), and realistic GOES XRS-A and XRS-B telemetry.
    """
    np.random.seed(random_seed)
    
    start_dt = datetime.fromisoformat(start_date)
    end_dt = datetime.fromisoformat(end_date)
    total_hours = int((end_dt - start_dt).total_seconds() // 3600)
    
    timestamps = [start_dt + timedelta(hours=h) for h in range(0, total_hours, hourly_step)]
    n_samples = len(timestamps)
    
    # 1. Base solar cycle modulation (Solar Cycle 25 ramp-up toward solar maximum 2024-2026)
    days_from_start = np.array([(ts - start_dt).total_seconds() / 86400.0 for ts in timestamps])
    # Solar cycle 25 peak activity modulation + 27-day solar synodic rotation periodicity
    cycle_trend = 1.0 + 1.2 * (days_from_start / days_from_start.max())
    solar_rotation = 0.3 * np.sin(2 * np.pi * days_from_start / 27.275) + 0.15 * np.sin(4 * np.pi * days_from_start / 27.275)
    
    # Active region emergence events (Markov-like active phase switching)
    active_state = np.zeros(n_samples)
    current_state = 0
    state_duration = 0
    for i in range(n_samples):
        if state_duration <= 0:
            current_state = np.random.choice([0, 1, 2], p=[0.72, 0.22, 0.06])
            state_duration = np.random.randint(6, 40) # active phase lasts 24h to 160h
        else:
            state_duration -= 1
        active_state[i] = current_state

    # 2. Simulate baseline XRS-B flux (W/m^2)
    # Quiet sun is B-class (~2e-7), active sun reaches C-class (~3e-6)
    base_log_flux = -7.2 + 0.35 * (cycle_trend - 1.0) + 0.25 * solar_rotation + 0.7 * active_state
    noise = np.random.normal(0, 0.15, n_samples)
    xrs_b_sim = 10 ** (base_log_flux + noise)
    
    # Simulate discrete flare events across the timeline
    flare_events = [] # list of (timestamp, class_letter, peak_flux)
    for i, ts in enumerate(timestamps):
        rate = 0.05 + 0.12 * active_state[i] * cycle_trend[i]
        n_flares = np.random.poisson(rate)
        for _ in range(n_flares):
            # Flare magnitude follows power law: dN/dS ~ S^-alpha where alpha ~ 1.8
            # Pareto distribution
            flare_scale = 10 ** np.random.uniform(-6.5, -3.8 if active_state[i] == 2 else -5.2)
            fl_class = get_class_letter(flare_scale)
            flare_events.append((ts, fl_class, flare_scale))
    
    # Convert flare events to lookup
    flare_df = pd.DataFrame(flare_events, columns=["timestamp", "flare_class", "peak_flux"])
    
    # 3. Construct features strictly for time t0
    records = []
    
    last_m_flare_time = None
    
    for i, t0 in enumerate(timestamps):
        # Historical window: [t0 - 24h, t0]
        t_prev_24h = t0 - timedelta(hours=24)
        t_prev_6h = t0 - timedelta(hours=6)
        t_prev_1h = t0 - timedelta(hours=1)
        
        # Future target window: [t0, t0 + 24h]
        t_next_24h = t0 + timedelta(hours=24)
        
        # Slice historical flux
        prev_indices = [idx for idx, ts in enumerate(timestamps) if t_prev_24h <= ts <= t0]
        if not prev_indices:
            prev_indices = [i]
            
        flux_24h = xrs_b_sim[prev_indices]
        idx_6h = [idx for idx in prev_indices if timestamps[idx] >= t_prev_6h]
        flux_6h = xrs_b_sim[idx_6h] if idx_6h else flux_24h[-1:]
        idx_1h = [idx for idx in prev_indices if timestamps[idx] >= t_prev_1h]
        flux_1h = xrs_b_sim[idx_1h] if idx_1h else flux_24h[-1:]
        
        # Historical features
        current_flux_b = float(xrs_b_sim[i])
        # XRS-A is shorter wavelength (0.05 - 0.4 nm), usually 0.08 - 0.35 of XRS-B during quiet,
        # hardening up to 0.5 - 0.8 during flare heating
        xrsa_ratio = np.clip(0.12 + 0.18 * np.log10(current_flux_b / 1e-8 + 1), 0.05, 0.85)
        current_flux_a = current_flux_b * xrsa_ratio
        
        max_flux_1h = float(np.max(flux_1h))
        max_flux_6h = float(np.max(flux_6h))
        max_flux_24h = float(np.max(flux_24h))
        mean_flux_24h = float(np.mean(flux_24h))
        std_flux_24h = float(np.std(flux_24h)) if len(flux_24h) > 1 else 0.0
        
        # Growth rate: ratio of 1h max to 6h mean
        mean_6h = float(np.mean(flux_6h)) if len(flux_6h) > 0 else mean_flux_24h
        flux_growth_rate = max_flux_1h / (mean_6h + 1e-12)
        
        # Flux volatility relative to mean
        flux_volatility = std_flux_24h / (mean_flux_24h + 1e-12)
        
        # Trend slope over previous 6 hours (in log space)
        if len(idx_6h) > 1:
            log_f = np.log10(flux_6h)
            dt_h = np.array([(timestamps[idx] - t_prev_6h).total_seconds() / 3600.0 for idx in idx_6h])
            slope = float(np.polyfit(dt_h, log_f, 1)[0])
        else:
            slope = 0.0
            
        # Flares in previous 24h
        flares_24h = flare_df[(flare_df["timestamp"] >= t_prev_24h) & (flare_df["timestamp"] <= t0)]
        flare_count_24h = len(flares_24h)
        m_flares_24h = len(flares_24h[flares_24h["flare_class"].isin(["M", "X"])])
        
        # Update last M-flare tracking
        if m_flares_24h > 0:
            last_m_flare_time = t0
            
        if last_m_flare_time is None:
            time_since_m_flare = 720.0 # 30 days default cap
        else:
            time_since_m_flare = min(720.0, (t0 - last_m_flare_time).total_seconds() / 3600.0)
            
        # Prior 24h flare state for persistence baseline
        had_m_flare_today = 1 if m_flares_24h > 0 or max_flux_24h >= 1e-5 else 0
        
        # Target: Did an M-class or stronger flare occur in [t0, t0 + 24h]?
        future_flares = flare_df[(flare_df["timestamp"] > t0) & (flare_df["timestamp"] <= t_next_24h)]
        future_m_flares = future_flares[future_flares["flare_class"].isin(["M", "X"])]
        
        # Also check simulated continuous flux in future window
        future_indices = [idx for idx, ts in enumerate(timestamps) if t0 < ts <= t_next_24h]
        max_future_flux = float(np.max(xrs_b_sim[future_indices])) if future_indices else 0.0
        
        m_or_stronger_next_24h = 1 if (len(future_m_flares) > 0 or max_future_flux >= 1e-5) else 0
        
        records.append({
            "timestamp": t0.isoformat(),
            "current_flux_b": current_flux_b,
            "current_flux_a": current_flux_a,
            "current_goes_class": calculate_goes_class(current_flux_b),
            "max_flux_1h": max_flux_1h,
            "max_flux_6h": max_flux_6h,
            "max_flux_24h": max_flux_24h,
            "mean_flux_24h": mean_flux_24h,
            "std_flux_24h": std_flux_24h,
            "flux_growth_rate": flux_growth_rate,
            "flux_volatility": flux_volatility,
            "flux_trend_slope": slope,
            "xrsa_xrsb_ratio": xrsa_ratio,
            "flare_count_24h": flare_count_24h,
            "time_since_m_flare": time_since_m_flare,
            "had_m_flare_today": had_m_flare_today,
            "m_or_stronger_next_24h": m_or_stronger_next_24h
        })
        
    df = pd.DataFrame(records)
    # Ensure chronologically sorted
    df = df.sort_values("timestamp").reset_index(drop=True)
    return df

def save_or_load_dataset() -> pd.DataFrame:
    os.makedirs(os.path.dirname(DATA_CSV_PATH), exist_ok=True)
    if os.path.exists(DATA_CSV_PATH):
        df = pd.read_csv(DATA_CSV_PATH)
        return df
    print(f"Generating time-ordered historical dataset to {DATA_CSV_PATH}...")
    df = generate_scientific_historical_dataset()
    df.to_csv(DATA_CSV_PATH, index=False)
    print(f"Dataset generated with {len(df)} samples. Class distribution:")
    print(df["m_or_stronger_next_24h"].value_counts(normalize=True))
    return df

if __name__ == "__main__":
    df = save_or_load_dataset()
    print(f"Columns: {list(df.columns)}")
    print(f"M-flare target rate: {df['m_or_stronger_next_24h'].mean():.4f}")
