"""
Unit Tests for Feature Engineering & Leakage Prevention
SOLAR SENTINEL AI - STARFORGE SW-2
"""

import os
import sys
sys.path.insert(0, os.path.abspath("."))

import unittest
from datetime import datetime, timezone, timedelta
from backend.app.services.feature_service import extract_features_from_observations, FEATURE_COLUMNS

class TestFeatureEngineering(unittest.TestCase):
    def setUp(self):
        self.t0 = datetime(2026, 11, 18, 12, 0, 0, tzinfo=timezone.utc)
        
        # Build 30 hours of observations: 24h before t0, and 6h after t0 (future!)
        self.observations = []
        for h in range(-24, 7):
            ts = self.t0 + timedelta(hours=h)
            # If in the future, set a massive X-class flare at +2 hours
            if h == 2:
                flux_b = 5e-4 # X5 flare in future!
            elif h == -2:
                flux_b = 2e-5 # M2 flare 2h in past
            else:
                flux_b = 2e-6 # quiet C2
            
            self.observations.append({
                "observed_at": ts.isoformat(),
                "xrs_a": flux_b * 0.2,
                "xrs_b": flux_b,
                "satellite": "GOES-16"
            })

    def test_zero_future_leakage(self):
        """
        Guarantees future measurements (e.g. the X5 flare at t0 + 2h) are NEVER
        included in the feature extraction at issue time t0.
        """
        features, vec = extract_features_from_observations(
            observations=self.observations,
            t0=self.t0
        )
        
        # Max flux in past 1h should NOT see the future flare
        self.assertLess(features["max_flux_1h"], 1e-4)
        # Max flux in past 24h should be the past M2 flare (2e-5), NOT the future X5 flare (5e-4)
        self.assertAlmostEqual(features["max_flux_24h"], 2e-5, places=8)
        self.assertNotEqual(features["max_flux_24h"], 5e-4)
        
    def test_feature_columns_completeness(self):
        features, vec = extract_features_from_observations(
            observations=self.observations,
            t0=self.t0
        )
        self.assertEqual(len(vec), len(FEATURE_COLUMNS))
        for col in FEATURE_COLUMNS:
            self.assertIn(col, features)
            self.assertIsNotNone(features[col])

if __name__ == "__main__":
    unittest.main()
