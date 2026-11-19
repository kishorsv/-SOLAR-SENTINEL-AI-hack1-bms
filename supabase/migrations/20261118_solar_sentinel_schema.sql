-- SOLAR SENTINEL AI - Supabase PostgreSQL Schema
-- Space Weather Intelligence & Solar Flare Probability Forecaster (STARFORGE SW-2)

-- 1. Solar Observations (GOES X-ray telemetry: XRS-A 0.05-0.4nm and XRS-B 0.1-0.8nm)
create table if not exists public.solar_observations (
    id bigint generated always as identity primary key,
    observed_at timestamptz not null,
    satellite text default 'GOES-16',
    xrs_a double precision,
    xrs_b double precision,
    flare_class text,
    source text not null default 'NOAA SWPC GOES Primary',
    quality_flag text default 'good',
    created_at timestamptz default now(),
    unique (observed_at, satellite)
);

create index if not exists idx_observations_time on public.solar_observations(observed_at desc);
create index if not exists idx_observations_xrs_b on public.solar_observations(xrs_b desc);

-- 2. Solar Flare Events (NASA DONKI / NOAA historical catalogue)
create table if not exists public.solar_flare_events (
    id bigint generated always as identity primary key,
    external_id text unique,
    start_time timestamptz not null,
    peak_time timestamptz,
    end_time timestamptz,
    flare_class text not null,
    peak_flux double precision,
    active_region_num text,
    source text default 'NASA DONKI',
    created_at timestamptz default now()
);

create index if not exists idx_flare_peak_time on public.solar_flare_events(peak_time desc);
create index if not exists idx_flare_class on public.solar_flare_events(flare_class);

-- 3. Model Versions
create table if not exists public.model_versions (
    id bigint generated always as identity primary key,
    model_name text not null,
    model_version text not null unique,
    description text,
    algorithm text not null,
    is_active boolean default false,
    created_at timestamptz default now()
);

-- 4. Forecast Predictions (24-hour ahead operational predictions)
create table if not exists public.forecast_predictions (
    id bigint generated always as identity primary key,
    issued_at timestamptz not null,
    valid_until timestamptz not null,
    probability double precision not null check (probability >= 0 and probability <= 1),
    model_name text not null,
    model_version text not null,
    risk_level text not null,
    input_cutoff timestamptz not null,
    confidence_score double precision default 0.95,
    features_json jsonb,
    verification_status text default 'pending', -- 'pending', 'hit', 'miss', 'correct_rejection', 'false_alarm'
    actual_max_class text,
    created_at timestamptz default now()
);

create index if not exists idx_predictions_time on public.forecast_predictions(issued_at desc);
create index if not exists idx_predictions_valid on public.forecast_predictions(valid_until desc);

-- 5. Model Metrics (Scientific validation results)
create table if not exists public.model_metrics (
    id bigint generated always as identity primary key,
    model_name text not null,
    model_version text not null,
    evaluation_date timestamptz default now(),
    brier_score double precision not null,
    tss double precision not null,
    precision_score double precision,
    recall_score double precision,
    f1_score double precision,
    calibration_error double precision,
    baseline_brier double precision not null,
    baseline_tss double precision not null,
    improvement_brier_pct double precision,
    test_samples integer not null,
    confusion_matrix jsonb,
    calibration_curve jsonb
);

-- 6. Training Runs
create table if not exists public.training_runs (
    id bigint generated always as identity primary key,
    run_timestamp timestamptz default now(),
    dataset_version text not null,
    train_samples integer not null,
    val_samples integer not null,
    test_samples integer not null,
    hyperparameters jsonb,
    brier_score double precision,
    tss double precision,
    status text default 'completed'
);

-- 7. Solar Alerts (Intelligent threshold notifications)
create table if not exists public.solar_alerts (
    id bigint generated always as identity primary key,
    alert_type text not null, -- 'HIGH_FLARE_PROBABILITY', 'OBSERVED_M_FLARE', 'OBSERVED_X_FLARE', 'XRS_SPIKE'
    severity text not null,   -- 'INFO', 'MODERATE', 'ELEVATED', 'CRITICAL'
    message text not null,
    event_time timestamptz default now(),
    forecast_id bigint references public.forecast_predictions(id),
    acknowledged boolean default false,
    created_at timestamptz default now()
);

create index if not exists idx_alerts_time on public.solar_alerts(event_time desc);

-- 8. API Synchronization Logs
create table if not exists public.api_sync_logs (
    id bigint generated always as identity primary key,
    source text not null,
    status text not null,
    records_received integer default 0,
    error_message text,
    latency_ms double precision,
    synced_at timestamptz default now()
);

create index if not exists idx_sync_time on public.api_sync_logs(synced_at desc);

-- 9. User Profiles & Preferences
create table if not exists public.user_profiles (
    id uuid primary key default gen_random_uuid(),
    email text unique,
    full_name text,
    role text default 'researcher',
    created_at timestamptz default now()
);

create table if not exists public.user_preferences (
    user_id uuid primary key references public.user_profiles(id) on delete cascade,
    theme text default 'dark',
    risk_threshold_alert double precision default 0.35,
    sound_alerts boolean default false,
    auto_refresh_seconds integer default 60,
    updated_at timestamptz default now()
);

-- Enable Row Level Security (RLS)
alter table public.solar_observations enable row level security;
alter table public.solar_flare_events enable row level security;
alter table public.forecast_predictions enable row level security;
alter table public.model_metrics enable row level security;
alter table public.model_versions enable row level security;
alter table public.training_runs enable row level security;
alter table public.solar_alerts enable row level security;
alter table public.api_sync_logs enable row level security;
alter table public.user_profiles enable row level security;
alter table public.user_preferences enable row level security;

-- Public read access policies for scientific transparency (anyone can view telemetry & metrics)
create policy "Allow public read access for observations" on public.solar_observations for select using (true);
create policy "Allow public read access for events" on public.solar_flare_events for select using (true);
create policy "Allow public read access for forecasts" on public.forecast_predictions for select using (true);
create policy "Allow public read access for model metrics" on public.model_metrics for select using (true);
create policy "Allow public read access for model versions" on public.model_versions for select using (true);
create policy "Allow public read access for alerts" on public.solar_alerts for select using (true);
create policy "Allow public read access for sync logs" on public.api_sync_logs for select using (true);

-- Insert initial model version
insert into public.model_versions (model_name, model_version, description, algorithm, is_active)
values 
    ('PersistenceBaseline', '1.0.0', 'Documented persistence baseline conditioned on prior 24h flare state', 'StateConditionalPersistence', false),
    ('LogisticRegression', '1.0.0', 'Balanced L2 Logistic Regression with Standard Scaler', 'LogisticRegression', false),
    ('RandomForest-Calibrated', '1.0.0', 'Primary Ensemble: 300 Trees with Isotonic Probability Calibration', 'RandomForestClassifier', true)
on conflict (model_version) do nothing;
