"""
Unit Tests for Scientific Evaluation Metrics
SOLAR SENTINEL AI - STARFORGE SW-2
"""

import os
import sys
sys.path.insert(0, os.path.abspath("."))

import unittest
import numpy as np
from backend.app.ml.train import compute_tss, compute_ece, PersistenceBaseline

class TestScientificMetrics(unittest.TestCase):
    def test_tss_perfect_skill(self):
        # Perfect predictions: TPR = 1.0, FPR = 0.0 -> TSS = 1.0
        y_true = np.array([0, 0, 1, 1])
        y_pred = np.array([0, 0, 1, 1])
        self.assertAlmostEqual(compute_tss(y_true, y_pred), 1.0)

    def test_tss_no_skill_random(self):
        # Constant prediction: e.g. all 1s -> TPR = 1.0, FPR = 1.0 -> TSS = 0.0
        y_true = np.array([0, 0, 1, 1])
        y_pred = np.array([1, 1, 1, 1])
        self.assertAlmostEqual(compute_tss(y_true, y_pred), 0.0)

    def test_tss_reverse_skill(self):
        # Inverted predictions: TPR = 0.0, FPR = 1.0 -> TSS = -1.0
        y_true = np.array([0, 0, 1, 1])
        y_pred = np.array([1, 1, 0, 0])
        self.assertAlmostEqual(compute_tss(y_true, y_pred), -1.0)

    def test_persistence_baseline_training_only(self):
        import pandas as pd
        # Synthetic training data
        had_flare_today = pd.Series([1, 1, 0, 0, 0])
        y_train = pd.Series([1, 0, 0, 0, 0])
        
        baseline = PersistenceBaseline()
        baseline.fit(had_flare_today, y_train)
        
        # P(flare tomorrow | flare today) = 1/2 = 0.5
        # P(flare tomorrow | quiet today) = 0/3 = 0.0
        self.assertAlmostEqual(baseline.p_given_flare_today, 0.5)
        self.assertAlmostEqual(baseline.p_given_quiet_today, 0.0)
        
        # Predict on new unseen points
        test_had_flare = pd.Series([1, 0])
        preds = baseline.predict_proba(test_had_flare)
        self.assertEqual(preds[0], 0.5)
        self.assertEqual(preds[1], 0.0)

if __name__ == "__main__":
    unittest.main()
