"""
Integration Tests for FastAPI Endpoint Handlers
SOLAR SENTINEL AI - STARFORGE SW-2
"""

import os
import sys
sys.path.insert(0, os.path.abspath("."))

import unittest
from backend.app.main import (
    root,
    get_health,
    get_latest_observation,
    get_current_forecast,
    get_model_metrics,
    get_feature_importance,
    get_alerts,
    query_assistant,
    AssistantQuery
)

class TestAPIEndpoints(unittest.TestCase):
    def test_root_endpoint(self):
        data = root()
        # If frontend build exists, it serves FileResponse; otherwise returns dict
        from fastapi.responses import FileResponse
        if isinstance(data, FileResponse):
            self.assertTrue(os.path.exists(data.path))
        else:
            self.assertEqual(data["system"], "SOLAR SENTINEL AI")

    def test_health_endpoint(self):
        data = get_health()
        self.assertIn("noaa_goes_api", data)
        self.assertIn("ml_model_service", data)
        self.assertEqual(data["ml_model_service"]["status"], "operational")

    def test_latest_observation(self):
        data = get_latest_observation()
        self.assertIn("xrs_b", data)
        self.assertIn("flare_class", data)

    def test_current_forecast(self):
        data = get_current_forecast()
        self.assertEqual(data["target"], "M_CLASS_OR_STRONGER")
        self.assertGreaterEqual(data["probability"], 0.0)
        self.assertLessEqual(data["probability"], 1.0)
        self.assertIn(data["risk_level"], ["QUIET", "LOW", "MODERATE", "ELEVATED", "HIGH"])
        self.assertTrue(data["calibrated"])

    def test_analytics_metrics(self):
        data = get_model_metrics()
        self.assertIn("brier_score", data)
        self.assertIn("tss", data)
        self.assertIn("baseline_brier", data)
        self.assertIn("improvement_brier_pct", data)
        self.assertGreater(data["tss"], 0.0)
        self.assertLess(data["brier_score"], data["baseline_brier"])

    def test_feature_importance(self):
        data = get_feature_importance()
        self.assertIsInstance(data, list)
        self.assertGreater(len(data), 5)
        self.assertIn("feature", data[0])
        self.assertIn("importance", data[0])

    def test_alerts_endpoint(self):
        data = get_alerts()
        self.assertIsInstance(data, list)

    def test_assistant_chat(self):
        payload = AssistantQuery(message="What is an M-class flare?")
        data = query_assistant(payload)
        self.assertIn("response", data)
        self.assertIn("M-Class", data["response"])

if __name__ == "__main__":
    unittest.main()
