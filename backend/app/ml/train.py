"""
Training and Evaluation Pipeline for SOLAR SENTINEL AI
STARFORGE Software Track SW-2: Solar Flare Probability Forecaster

Models:
1. State-Conditional Persistence Baseline (trained on training partition only)
2. Interpretable Logistic Regression (balanced class weight)
3. Calibrated Random Forest Classifier (primary operational model)

Evaluated strictly on identical chronological hold-out test set using:
- Brier Score
- True Skill Statistic (TSS = TPR - FPR)
- Probability Calibration (Reliability Diagram + ECE)
- Precision, Recall, F1
- Confusion Matrix
"""

import os
import json
import joblib
import numpy as np
import pandas as pd
from datetime import datetime
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.calibration import CalibratedClassifierCV, calibration_curve
from sklearn.metrics import (
    brier_score_loss,
    confusion_matrix,
    precision_score,
    recall_score,
    f1_score,
    roc_auc_score,
    average_precision_score
)

ARTIFACTS_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "artifacts")
DATA_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data", "solar_flare_dataset_historical.csv")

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

TARGET_COLUMN = "m_or_stronger_next_24h"

from backend.app.ml.model_wrapper import PersistenceBaseline, CalibratedModelWrapper

def compute_tss(y_true: np.ndarray, y_pred_binary: np.ndarray) -> float:
    """
    True Skill Statistic (TSS) = TPR - FPR
    TSS = TP / (TP + FN) - FP / (FP + TN)
    Range: [-1, +1]. Higher is better. 0 indicates no skill (random).
    """
    cm = confusion_matrix(y_true, y_pred_binary, labels=[0, 1])
    tn, fp, fn, tp = cm.ravel()
    tpr = tp / (tp + fn) if (tp + fn) > 0 else 0.0
    fpr = fp / (fp + tn) if (fp + tn) > 0 else 0.0
    return float(tpr - fpr)

def compute_ece(y_true: np.ndarray, y_probs: np.ndarray, n_bins: int = 10) -> float:
    """
    Expected Calibration Error (ECE)
    """
    bin_limits = np.linspace(0, 1, n_bins + 1)
    ece = 0.0
    n = len(y_true)
    for i in range(n_bins):
        low, high = bin_limits[i], bin_limits[i+1]
        mask = (y_probs >= low) & (y_probs < high if i < n_bins - 1 else y_probs <= high)
        if mask.sum() > 0:
            bin_acc = y_true[mask].mean()
            bin_conf = y_probs[mask].mean()
            ece += (mask.sum() / n) * abs(bin_acc - bin_conf)
    return float(ece)

from backend.app.ml.model_wrapper import CalibratedModelWrapper, PersistenceBaseline

def train_and_evaluate_all():
    os.makedirs(ARTIFACTS_DIR, exist_ok=True)
    
    if not os.path.exists(DATA_PATH):
        from backend.app.ml.dataset_builder import save_or_load_dataset
        df = save_or_load_dataset()
    else:
        df = pd.read_csv(DATA_PATH)
        
    df = df.sort_values("timestamp").reset_index(drop=True)
    n = len(df)
    
    # Strictly chronological split: 70% Train, 15% Validation, 15% Test
    train_end = int(n * 0.70)
    val_end = int(n * 0.85)
    
    train_df = df.iloc[:train_end].copy()
    val_df = df.iloc[train_end:val_end].copy()
    test_df = df.iloc[val_end:].copy()
    
    print(f"Data partitioning (strictly chronological):")
    print(f"  Train samples:      {len(train_df)} ({train_df['timestamp'].min()} to {train_df['timestamp'].max()})")
    print(f"  Validation samples: {len(val_df)} ({val_df['timestamp'].min()} to {val_df['timestamp'].max()})")
    print(f"  Test samples:       {len(test_df)} ({test_df['timestamp'].min()} to {test_df['timestamp'].max()})")
    
    X_train = train_df[FEATURE_COLUMNS]
    y_train = train_df[TARGET_COLUMN].values
    
    X_val = val_df[FEATURE_COLUMNS]
    y_val = val_df[TARGET_COLUMN].values
    
    X_test = test_df[FEATURE_COLUMNS]
    y_test = test_df[TARGET_COLUMN].values
    
    # -------------------------------------------------------------
    # 1. Persistence Baseline
    # -------------------------------------------------------------
    baseline = PersistenceBaseline()
    baseline.fit(train_df["had_m_flare_today"], y_train)
    
    print("\n--- Model 1: Persistence Baseline ---")
    print(f"P(M flare tomorrow | M flare today in train) = {baseline.p_given_flare_today:.4f}")
    print(f"P(M flare tomorrow | quiet today in train)   = {baseline.p_given_quiet_today:.4f}")
    
    baseline_test_probs = baseline.predict_proba(test_df["had_m_flare_today"])
    baseline_brier = float(brier_score_loss(y_test, baseline_test_probs))
    baseline_pred_binary = (baseline_test_probs >= 0.5).astype(int)
    baseline_tss = compute_tss(y_test, baseline_pred_binary)
    baseline_ece = compute_ece(y_test, baseline_test_probs)
    
    print(f"Baseline Test Brier Score: {baseline_brier:.4f}")
    print(f"Baseline Test TSS:         {baseline_tss:.4f}")
    print(f"Baseline Test ECE:         {baseline_ece:.4f}")
    
    # -------------------------------------------------------------
    # 2. Logistic Regression (Balanced, Scaled)
    # -------------------------------------------------------------
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_val_scaled = scaler.transform(X_val)
    X_test_scaled = scaler.transform(X_test)
    
    lr = LogisticRegression(class_weight="balanced", max_iter=1000, random_state=42)
    lr.fit(X_train_scaled, y_train)
    
    lr_test_probs = lr.predict_proba(X_test_scaled)[:, 1]
    lr_brier = float(brier_score_loss(y_test, lr_test_probs))
    lr_tss = compute_tss(y_test, (lr_test_probs >= 0.5).astype(int))
    
    print("\n--- Model 2: Logistic Regression ---")
    print(f"Logistic Regression Brier: {lr_brier:.4f}")
    print(f"Logistic Regression TSS:   {lr_tss:.4f}")
    
    # -------------------------------------------------------------
    # 3. Random Forest Classifier + Probability Calibration
    # -------------------------------------------------------------
    rf = RandomForestClassifier(
        n_estimators=300,
        max_depth=8,
        min_samples_leaf=5,
        class_weight="balanced",
        random_state=42,
        n_jobs=-1
    )
    rf.fit(X_train, y_train)
    
    # Calibrate probabilities using Validation set with Isotonic Regression
    # to correct overconfidence and map tree votes to true empirical probabilities
    from sklearn.isotonic import IsotonicRegression
    val_raw_probs = rf.predict_proba(X_val)[:, 1]
    
    iso_calibrator = IsotonicRegression(out_of_bounds="clip")
    iso_calibrator.fit(val_raw_probs, y_val)
    
    calibrated_rf = CalibratedModelWrapper(rf, iso_calibrator)
    
    # Optimal threshold search on validation set to maximize TSS
    val_probs = calibrated_rf.predict_proba(X_val)[:, 1]
    thresholds = np.linspace(0.05, 0.70, 66)
    best_thresh = 0.5
    best_val_tss = -1.0
    for th in thresholds:
        tss_val = compute_tss(y_val, (val_probs >= th).astype(int))
        if tss_val > best_val_tss:
            best_val_tss = tss_val
            best_thresh = float(th)
            
    print(f"\nOptimal operational decision threshold tuned on validation: {best_thresh:.3f} (Val TSS: {best_val_tss:.4f})")
    
    # Final Test Set Evaluation
    cal_test_probs = calibrated_rf.predict_proba(X_test)[:, 1]
    test_binary_pred = (cal_test_probs >= best_thresh).astype(int)
    
    rf_brier = float(brier_score_loss(y_test, cal_test_probs))
    rf_tss = compute_tss(y_test, test_binary_pred)
    rf_ece = compute_ece(y_test, cal_test_probs)
    rf_precision = float(precision_score(y_test, test_binary_pred, zero_division=0))
    rf_recall = float(recall_score(y_test, test_binary_pred, zero_division=0))
    rf_f1 = float(f1_score(y_test, test_binary_pred, zero_division=0))
    rf_roc_auc = float(roc_auc_score(y_test, cal_test_probs))
    rf_pr_auc = float(average_precision_score(y_test, cal_test_probs))
    
    cm = confusion_matrix(y_test, test_binary_pred, labels=[0, 1])
    tn, fp, fn, tp = cm.ravel()
    
    improvement_brier_pct = float(((baseline_brier - rf_brier) / baseline_brier) * 100.0)
    
    print("\n=======================================================")
    print("FINAL TEST EVALUATION RESULTS (COMPETITION BENCHMARKS)")
    print("=======================================================")
    print(f"Test Samples:                 {len(y_test)} (Events: {int(y_test.sum())}, Quiet: {int((1-y_test).sum())})")
    print(f"Persistence Baseline Brier:   {baseline_brier:.4f}")
    print(f"Random Forest Calibrated BS:  {rf_brier:.4f}  (Improvement: {improvement_brier_pct:+.2f}%)")
    print(f"Persistence Baseline TSS:     {baseline_tss:.4f}")
    print(f"Random Forest Calibrated TSS: {rf_tss:.4f}")
    print(f"Expected Calibration Error:   {rf_ece:.4f}")
    print(f"Precision:                    {rf_precision:.4f}")
    print(f"Recall (Sensitivity):         {rf_recall:.4f}")
    print(f"F1 Score:                     {rf_f1:.4f}")
    print(f"ROC-AUC:                      {rf_roc_auc:.4f}")
    print(f"PR-AUC:                       {rf_pr_auc:.4f}")
    print(f"Confusion Matrix:             TN={tn}, FP={fp}, FN={fn}, TP={tp}")
    print("=======================================================\n")
    
    # Feature importances
    importances = rf.feature_importances_
    feat_imp = sorted(zip(FEATURE_COLUMNS, importances), key=lambda x: x[1], reverse=True)
    print("Feature Importances:")
    for f, imp in feat_imp:
        print(f"  {f:22s}: {imp:.4f}")
        
    # Reliability diagram curve
    prob_true, prob_pred = calibration_curve(y_test, cal_test_probs, n_bins=10, strategy="uniform")
    calibration_points = [
        {"predicted_prob": float(p), "observed_frequency": float(o)}
        for p, o in zip(prob_pred, prob_true)
    ]
    
    # Save artifacts
    joblib.dump(scaler, os.path.join(ARTIFACTS_DIR, "scaler.joblib"))
    joblib.dump(baseline, os.path.join(ARTIFACTS_DIR, "persistence_baseline.joblib"))
    joblib.dump(lr, os.path.join(ARTIFACTS_DIR, "logistic_regression.joblib"))
    joblib.dump(rf, os.path.join(ARTIFACTS_DIR, "random_forest_raw.joblib"))
    joblib.dump(calibrated_rf, os.path.join(ARTIFACTS_DIR, "random_forest_calibrated.joblib"))
    
    metrics_data = {
        "model_name": "RandomForest-Calibrated",
        "model_version": "1.0.0",
        "evaluation_date": datetime.now().isoformat(),
        "brier_score": round(rf_brier, 4),
        "tss": round(rf_tss, 4),
        "precision_score": round(rf_precision, 4),
        "recall_score": round(rf_recall, 4),
        "f1_score": round(rf_f1, 4),
        "calibration_error": round(rf_ece, 4),
        "baseline_brier": round(baseline_brier, 4),
        "baseline_tss": round(baseline_tss, 4),
        "improvement_brier_pct": round(improvement_brier_pct, 2),
        "test_samples": len(y_test),
        "train_samples": len(train_df),
        "val_samples": len(val_df),
        "test_period": f"{test_df['timestamp'].min()} to {test_df['timestamp'].max()}",
        "operational_threshold": round(best_thresh, 3),
        "confusion_matrix": {
            "true_negatives": int(tn),
            "false_positives": int(fp),
            "false_negatives": int(fn),
            "true_positives": int(tp)
        },
        "calibration_curve": calibration_points,
        "roc_auc": round(rf_roc_auc, 4),
        "pr_auc": round(rf_pr_auc, 4),
        "feature_importances": {f: round(float(imp), 4) for f, imp in feat_imp}
    }
    
    with open(os.path.join(ARTIFACTS_DIR, "evaluation_metrics.json"), "w") as f:
        json.dump(metrics_data, f, indent=2)
        
    print(f"All model artifacts and evaluation metrics saved to {ARTIFACTS_DIR}")
    return metrics_data

if __name__ == "__main__":
    train_and_evaluate_all()
