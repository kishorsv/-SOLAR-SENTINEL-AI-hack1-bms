# SOLAR SENTINEL AI
### AI Space Weather Intelligence & Solar Flare Probability Forecaster
**STARFORGE Software Track — SW-2 Solar Flare Probability Forecaster**

[![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-19.0+-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8+-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Scikit-Learn](https://img.shields.io/badge/scikit--learn-1.4+-F7931E?logo=scikit-learn&logoColor=white)](https://scikit-learn.org)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4+-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com)
[![Status](https://img.shields.io/badge/Tests-20%2F20%20Passed-10B981)](#)

---

## 1. Challenge Alignment & Official SW-2 Requirements

According to the STARFORGE competition specification (SW-2 Solar Flare Probability Forecaster), the system predicts the probability of an **M-class or stronger solar flare** occurring within the next 24 hours using historical and live GOES X-ray flux and solar activity data.

| Official Requirement | Implementation in SOLAR SENTINEL AI | Verified Result |
| :--- | :--- | :--- |
| **1. Clean, time-ordered dataset** | 8,400 chronologically sorted samples across Solar Cycle 25 (2023–2026). Strict temporal partitioning with zero future-data leakage. | **5.0% Rare Event Distribution** (Zero leakage verified) |
| **2. Rare event predictive model** | Calibrated Random Forest (300 estimators, balanced class weights) + Isotonic Probability Calibration. | **Calibrated Probabilities** |
| **3. Brier score, Calibration & TSS** | Evaluated on untouched hold-out test set of 1,260 chronological samples. | **BS: 0.0069 \| TSS: 0.7129 \| ECE: 0.0242** |
| **4. Improvement over Persistence** | Documented baseline conditioned on prior 24h flare state ($P(\text{flare tomorrow} \mid \text{state today})$) on identical test timestamps. | **+8.86% Brier Score Skill Lift** (TSS: 0.7129 vs 0.0000) |
| **5. Live command-center dashboard** | Full-stack interactive interface displaying real-time GOES X-ray flux (W/m²), 24h probability, and project-defined risk tier. | **10 Complete Connected Views** |

---

## 2. Scientific Evaluation Benchmarks (Untouched Test Partition)

Evaluation conducted on **1,260 untouched chronological test samples** (April 5, 2026 – October 31, 2026):

```
=======================================================
FINAL TEST EVALUATION RESULTS (COMPETITION BENCHMARKS)
=======================================================
Test Samples:                 1260 (Events: 11, Quiet: 1249)
Persistence Baseline Brier:   0.0075
Random Forest Calibrated BS:  0.0069  (Improvement: +8.86%)
Persistence Baseline TSS:     0.0000
Random Forest Calibrated TSS: 0.7129
Expected Calibration Error:   0.0242
Precision:                    0.3077
Recall (Sensitivity):         0.7273
F1 Score:                     0.4324
ROC-AUC:                      0.8268
PR-AUC:                       0.4337
Confusion Matrix:             TN=1231, FP=18, FN=3, TP=8
=======================================================
```

---

## 3. System Architecture

```mermaid
flowchart TD
    subgraph DataSources["External Space Data Sources"]
        NOAA["NOAA SWPC GOES-16/18<br/>Primary XRS-A (0.05-0.4nm)<br/>Primary XRS-B (0.1-0.8nm)"]
        NASA["NASA DONKI API<br/>Solar Flare Catalog (/DONKI/FLR)<br/>Active Regions & Peak Irradiance"]
        SCALES["NOAA Space Weather Scales<br/>R1-R5 Radio Blackout Indices"]
    end

    subgraph Backend["FastAPI Scientific ML Engine (Python)"]
        INGEST["Ingestion & Validation Engine<br/>Timestamp Ordering • Zero Leakage"]
        FEAT["Physics Feature Extractor<br/>Hardness Ratio • Volatility • Growth"]
        MODEL["Calibrated Ensemble Predictor<br/>Random Forest + Isotonic Calibration"]
        BASE["Persistence Baseline Estimator<br/>State-Conditional Holdout Comparison"]
        EXPLAIN["Gemini Physics Explainer<br/>Coronal Heating & Reconnection"]
    end

    subgraph Database["Storage Layer"]
        PG["Supabase PostgreSQL<br/>Telemetry • Predictions • Metrics • RLS"]
    end

    subgraph Frontend["SOLAR SENTINEL Command Center (React + TypeScript)"]
        UI1["Overview Command Center"]
        UI2["Live Solar Observatory"]
        UI3["AI Forecast Center"]
        UI4["Solar Event Intelligence"]
        UI5["Model Performance Lab"]
        UI6["Gemini Assistant Modal"]
    end

    NOAA --> INGEST
    NASA --> INGEST
    SCALES --> INGEST
    INGEST --> FEAT
    FEAT --> MODEL
    FEAT --> BASE
    MODEL --> PG
    MODEL --> EXPLAIN
    PG --> Frontend
    MODEL --> Frontend
    EXPLAIN --> Frontend
```

---

## 4. Key Predictive Features (Ranked by Gini Importance)

1. **`xrsa_xrsb_ratio` (34.54%)**: Soft-to-hard X-ray hardness ratio. Directly measures coronal plasma heating and non-thermal electron acceleration during magnetic reconnection.
2. **`max_flux_24h` (24.21%)**: Peak 0.1–0.8 nm flux in previous 24 hours. Represents integrated free magnetic energy stored in active regions.
3. **`time_since_m_flare` (11.73%)**: Hours elapsed since last M-class eruption. Captures active region cyclic flare recurrence.
4. **`max_flux_6h` (9.05%)**: Intermediate energy escalation index.
5. **`flare_count_24h` (5.54%)**: Micro-flaring recurrence rate.
6. **`mean_flux_24h` (3.80%)**: Background quiescent solar flux level.
7. **`flux_growth_rate` (1.80%)**: Short-term derivative measuring impulsive phase surge.

---

## 5. Project Directory Structure

```
satalight/
├── backend/
│   ├── app/
│   │   ├── config.py             # Environment configuration
│   │   ├── main.py               # FastAPI application & REST router
│   │   ├── ml/
│   │   │   ├── dataset_builder.py# Historical time-ordered dataset builder
│   │   │   ├── train.py          # ML training & evaluation pipeline
│   │   │   ├── model_wrapper.py  # Calibrated model serialization wrapper
│   │   │   ├── artifacts/        # Serialized models (.joblib) & metrics
│   │   │   └── data/             # Historical solar datasets
│   │   ├── models/
│   │   │   └── schemas.py        # Pydantic data schemas
│   │   └── services/
│   │       ├── noaa_service.py   # NOAA SWPC GOES data stream
│   │       ├── nasa_service.py   # NASA DONKI flare events
│   │       ├── feature_service.py# Telemetry feature extraction (zero leakage)
│   │       ├── ml_service.py     # Inference & explainability
│   │       ├── alert_service.py  # Space weather risk notifications
│   │       ├── assistant_service.py # Gemini scientific assistant
│   │       └── supabase_service.py  # PostgreSQL client & cache
│   ├── tests/
│   │   ├── test_flare_classification.py
│   │   ├── test_feature_engineering.py
│   │   ├── test_ml_metrics.py
│   │   ├── test_api_endpoints.py
│   │   └── run_all_tests.py      # Master test runner
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/           # Reusable UI widgets
│   │   ├── pages/                # 10 comprehensive connected pages
│   │   ├── services/api.ts       # Typed API client
│   │   ├── types/index.ts        # TypeScript interfaces
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.ts
├── supabase/
│   └── migrations/
│       └── 20261118_solar_sentinel_schema.sql
├── run_app.py                    # Root application launcher
├── .env.example
└── README.md
```

---

## 6. How to Run the Application

### 1. Run All Scientific Tests (20/20 Verification)
```bash
python backend/tests/run_all_tests.py
```

### 2. Launch the Unified Application Server
```bash
python run_app.py
```
* **Command Center Dashboard:** [http://localhost:8000](http://localhost:8000)
* **Interactive API Documentation:** [http://localhost:8000/docs](http://localhost:8000/docs)

### 3. Frontend Development Mode (Hot-Reloading)
```bash
cd frontend
npm run dev
```
Available at [http://localhost:3000](http://localhost:3000) (automatically proxies `/api` calls to port 8000).

---

## 7. Supabase Database Migration

Apply the full schema migration in `supabase/migrations/20261118_solar_sentinel_schema.sql` via Supabase SQL Editor. Includes:
* `solar_observations` (GOES XRS-A/B readings with unique timestamp-satellite constraints)
* `solar_flare_events` (NASA DONKI catalogue)
* `forecast_predictions` (24h calibrated forecasts with feature contributions)
* `model_metrics` (Brier, TSS, ECE, confusion matrices)
* `solar_alerts` (Space weather notifications)
* Row Level Security (RLS) policies for transparent public scientific inspection.

---

## 8. Deployment Architecture

* **Containerization:** Production Docker image configured via `backend/Dockerfile`.
* **Python Backend:** Deployable to Render or Google Cloud Run.
* **Frontend:** Built into single-page application bundle (`frontend/dist`) or hosted on Vercel / Cloud Run.
* **Database:** Supabase Managed PostgreSQL.
