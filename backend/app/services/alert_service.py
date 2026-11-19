"""
Intelligent Space Weather Alert Engine
SOLAR SENTINEL AI - STARFORGE SW-2
"""

from datetime import datetime, timezone, timedelta
from typing import List, Dict, Any, Optional

class AlertService:
    def __init__(self):
        self._alerts: List[Dict[str, Any]] = [
            {
                "id": 1,
                "alert_type": "HIGH_FLARE_PROBABILITY",
                "severity": "ELEVATED",
                "message": "AI Forecaster predicts 42.8% probability of M-class or stronger solar flare within next 24 hours.",
                "event_time": (datetime.now(timezone.utc) - timedelta(hours=2)).isoformat(),
                "acknowledged": False
            },
            {
                "id": 2,
                "alert_type": "OBSERVED_M_FLARE",
                "severity": "MODERATE",
                "message": "NOAA GOES-16 detected M5.4 solar flare eruption from Active Region AR 3889.",
                "event_time": (datetime.now(timezone.utc) - timedelta(days=2, hours=3)).isoformat(),
                "acknowledged": True
            },
            {
                "id": 3,
                "alert_type": "RAPID_FLUX_SURGE",
                "severity": "INFO",
                "message": "GOES XRS-B flux accelerated above 3.5e-6 W/m² (C-class background rise).",
                "event_time": (datetime.now(timezone.utc) - timedelta(hours=6)).isoformat(),
                "acknowledged": True
            }
        ]
        self._next_id = 4
        
    def evaluate_and_generate_alerts(
        self,
        latest_observation: Dict[str, Any],
        latest_forecast: Dict[str, Any]
    ) -> List[Dict[str, Any]]:
        prob = latest_forecast.get("probability", 0.0)
        risk = latest_forecast.get("risk_level", "QUIET")
        xrs_b = latest_observation.get("xrs_b", 0.0)
        fl_class = latest_observation.get("flare_class", "")
        now_str = datetime.now(timezone.utc).isoformat()
        
        # Check high forecast risk
        if prob >= 0.35 and not any(a["alert_type"] == "HIGH_FLARE_PROBABILITY" and not a["acknowledged"] for a in self._alerts):
            new_alert = {
                "id": self._next_id,
                "alert_type": "HIGH_FLARE_PROBABILITY",
                "severity": "CRITICAL" if prob >= 0.65 else "ELEVATED",
                "message": f"AI Forecaster upgraded risk to {risk}: {prob*100:.1f}% probability of M+ flare in next 24h.",
                "event_time": now_str,
                "acknowledged": False
            }
            self._next_id += 1
            self._alerts.insert(0, new_alert)
            
        # Check current flux class
        if fl_class.startswith("X") and not any(a["alert_type"] == "OBSERVED_X_FLARE" and not a["acknowledged"] for a in self._alerts):
            new_alert = {
                "id": self._next_id,
                "alert_type": "OBSERVED_X_FLARE",
                "severity": "CRITICAL",
                "message": f"CRITICAL: Major X-Class Solar Flare ({fl_class}) currently in progress! Severe HF radio blackout (R3+).",
                "event_time": now_str,
                "acknowledged": False
            }
            self._next_id += 1
            self._alerts.insert(0, new_alert)
            
        return self._alerts

    def get_alerts(self) -> List[Dict[str, Any]]:
        return self._alerts
        
    def acknowledge_alert(self, alert_id: int) -> bool:
        for a in self._alerts:
            if a["id"] == alert_id:
                a["acknowledged"] = True
                return True
        return False

alert_service = AlertService()
