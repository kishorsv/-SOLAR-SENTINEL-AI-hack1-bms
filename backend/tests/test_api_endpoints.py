"""
Integration Tests for FastAPI Endpoint Handlers
SOLAR SENTINEL AI - STARFORGE SW-2 & Operational Space Weather Intelligence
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
    AssistantQuery,
    get_solar_activity_metrics,
    get_solar_wind,
    get_geomagnetic_status,
    get_sector_impact_assessment,
    get_digital_twin_scenarios,
    run_custom_impact_simulation,
    CustomSimulationRequest,
    get_global_map_layers,
    get_prediction_audit_trail
)

class TestAPIEndpoints(unittest.TestCase):
    def test_root_endpoint(self):
        data = root()
        from fastapi.responses import FileResponse
        if isinstance(data, FileResponse):
            self.assertTrue(os.path.exists(data.path))
        else:
            self.assertEqual(data["system"], "SOLAR SENTINEL AI")

    def test_health_endpoint(self):
        data = get_health()
        self.assertIn("noaa_goes_api", data)
        self.assertIn("noaa_solar_wind_api", data)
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
        self.assertIn("persistence_baseline_probability", data)
        self.assertIn("logistic_regression_probability", data)

    def test_solar_activity_metrics(self):
        data = get_solar_activity_metrics()
        self.assertIn("peak_flux_24h", data)
        self.assertIn("flux_growth_rate", data)
        self.assertIn("activity_trend", data)
        self.assertIn(data["activity_trend"], ["RISING", "STABLE", "DECAYING"])

    def test_solar_wind(self):
        data = get_solar_wind()
        self.assertIn("speed_km_s", data)
        self.assertIn("imf_bz_nt", data)
        self.assertGreater(data["speed_km_s"], 200.0)

    def test_geomagnetic_status(self):
        data = get_geomagnetic_status()
        self.assertIn("kp_index", data)
        self.assertIn("g_scale", data)
        self.assertGreaterEqual(data["kp_index"], 0.0)

    def test_sector_impact_assessment(self):
        data = get_sector_impact_assessment()
        self.assertIsInstance(data, list)
        self.assertEqual(len(data), 5)
        sector_ids = [s["sector_id"] for s in data]
        self.assertIn("hf_comms", sector_ids)
        self.assertIn("gnss_navigation", sector_ids)
        self.assertIn("power_grid", sector_ids)

    def test_digital_twin_scenarios(self):
        scenarios = get_digital_twin_scenarios()
        self.assertIsInstance(scenarios, list)
        self.assertGreaterEqual(len(scenarios), 3)
        for sc in scenarios:
            self.assertTrue(sc["is_simulation"])
            self.assertIn("physical_mechanism", sc)

    def test_custom_impact_simulation(self):
        req = CustomSimulationRequest(
            flare_class="X2.5",
            kp_index=7.0,
            solar_wind_speed=720.0,
            imf_bz=-12.0
        )
        sim = run_custom_impact_simulation(req)
        self.assertTrue(sim["is_simulation"])
        self.assertIn("sector_impacts", sim)
        self.assertEqual(len(sim["sector_impacts"]), 5)

    def test_global_map_layers(self):
        geo = get_global_map_layers()
        self.assertIn("subsolar_latitude", geo)
        self.assertIn("subsolar_longitude", geo)
        self.assertIn("sunlit_absorption_db", geo)
        self.assertIn("auroral_oval_lat_min", geo)
        self.assertIn("geo_hotspots", geo)

    def test_prediction_audit_trail(self):
        audit = get_prediction_audit_trail()
        self.assertIsInstance(audit, list)
        self.assertGreater(len(audit), 0)
        self.assertIn("prediction_id", audit[0])
        self.assertIn("predicted_probability", audit[0])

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

    def test_liveness_and_readiness_probes(self):
        from backend.app.main import liveness_probe, readiness_probe
        live = liveness_probe()
        self.assertEqual(live["status"], "alive")
        ready = readiness_probe()
        self.assertEqual(ready["status"], "ready")

    def test_safe_diagnostics(self):
        from backend.app.main import get_diagnostics
        diag = get_diagnostics()
        self.assertIn("configuration", diag)
        self.assertIn("cache", diag)
        self.assertIn("database", diag)
        # Verify no secret values leaked
        config_str = str(diag["configuration"])
        self.assertNotIn("Bearer", config_str)
        self.assertNotIn("eyJh", config_str)

    def test_database_persistence_crud(self):
        from backend.app.services.supabase_service import supabase_service
        # Test inserting and reading sync logs
        test_source = "Test_Persistence_Verification"
        supabase_service.log_sync(test_source, "success", 123, latency_ms=12.5)
        logs = supabase_service.get_sync_logs(limit=10)
        self.assertTrue(any(l["source"] == test_source for l in logs))

        # Test health status check
        db_health = supabase_service.get_health_status()
        self.assertEqual(db_health["status"], "healthy")
        self.assertTrue(db_health["wal_mode_active"])

    def test_rate_limiter_logic(self):
        from backend.app.services.rate_limiter import SlidingWindowRateLimiter
        test_limiter = SlidingWindowRateLimiter(requests_per_minute=5)
        test_ip = "192.168.1.99"
        for _ in range(5):
            allowed, _ = test_limiter.is_allowed(test_ip, limit=5)
            self.assertTrue(allowed)
        # 6th request should be blocked
        allowed, retry_after = test_limiter.is_allowed(test_ip, limit=5)
        self.assertFalse(allowed)
        self.assertGreaterEqual(retry_after, 1)

    def test_shared_cache_deduplication(self):
        from backend.app.services.cache_service import shared_cache
        call_counter = [0]
        def expensive_call():
            call_counter[0] += 1
            return {"result": 42}

        # First call executes function
        res1 = shared_cache.get_or_compute("test_key_dedup", expensive_call, ttl_seconds=10)
        self.assertEqual(res1["result"], 42)
        self.assertEqual(call_counter[0], 1)

        # Subsequent call reads from cache without re-executing
        res2 = shared_cache.get_or_compute("test_key_dedup", expensive_call, ttl_seconds=10)
        self.assertEqual(res2["result"], 42)
        self.assertEqual(call_counter[0], 1) # Still 1!

if __name__ == "__main__":
    unittest.main()
