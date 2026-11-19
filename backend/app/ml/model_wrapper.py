"""
Calibrated Model Wrapper for Solar Flare Forecaster
"""

import numpy as np

class CalibratedModelWrapper:
    """
    Wrapper coupling base classifier with fitted Isotonic probability calibrator.
    """
    def __init__(self, base_estimator, calibrator):
        self.base_estimator = base_estimator
        self.calibrator = calibrator
        
    def predict_proba(self, X):
        raw = self.base_estimator.predict_proba(X)[:, 1]
        cal = self.calibrator.transform(raw)
        cal = np.clip(cal, 0.001, 0.999)
        return np.column_stack([1.0 - cal, cal])
        
    def predict(self, X, threshold=0.5):
        probs = self.predict_proba(X)[:, 1]
        return (probs >= threshold).astype(int)

class PersistenceBaseline:
    """
    Persistence baseline that assumes tomorrow will look like today.
    Calculates P(flare tomorrow | flare today) and P(flare tomorrow | no flare today)
    strictly from the training dataset.
    """
    def __init__(self):
        self.p_given_flare_today = 0.5
        self.p_given_quiet_today = 0.05
        
    def fit(self, had_flare_today_series, y_train):
        import pandas as pd
        mask_flare = (had_flare_today_series == 1)
        if mask_flare.sum() > 0:
            self.p_given_flare_today = float(y_train[mask_flare].mean())
        else:
            self.p_given_flare_today = float(y_train.mean())
            
        mask_quiet = (had_flare_today_series == 0)
        if mask_quiet.sum() > 0:
            self.p_given_quiet_today = float(y_train[mask_quiet].mean())
        else:
            self.p_given_quiet_today = float(y_train.mean())
            
    def predict_proba(self, had_flare_today_series):
        probs = np.where(had_flare_today_series == 1, self.p_given_flare_today, self.p_given_quiet_today)
        return probs
