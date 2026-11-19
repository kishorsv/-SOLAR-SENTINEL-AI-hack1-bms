"""
Intelligent Space Weather Adaptive Alert Center
SOLAR SENTINEL AI - STARFORGE SW-2 & Operational Space Weather Decision Support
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
                "acknowledged": False,
                "source": "Solar Sentinel AI Forecasting Engine",
                "mitigation_action": "Verify secondary communications on trans-oceanic flight corridors; place LEO satellite orbit drag models on 4h update."
            },
            {
                "id": 2,
                "alert_type": "OBSERVED_M_FLARE",
                "severity": "MODERATE",
                "message": "NOAA GOES-16 detected M5.4 solar flare eruption from Active Region AR 3889.",
                "event_time": (datetime.now(timezone.utc) - timedelta(days=2, hours=3)).isoformat(),
                "acknowledged": True,
                "source": "NOAA SWPC GOES-16 Primary XRS",
                "mitigation_action": "Daylight HF radio frequencies (3-15 MHz) experienced temporary degradation."
            },
            {
                "id": 3,
                "alert_type": "RAPID_FLUX_SURGE",
                "severity": "INFO",
                "message": "GOES XRS-B flux accelerated above 3.5e-6 W/m² (C-class background rise).",
                "event_time": (datetime.now(timezone.utc) - timedelta(hours=6)).isoformat(),
                "acknowledged": True,
                "source": "NOAA SWPC Telemetry Stream",
                "mitigation_action": "Standard background monitoring active."
            }
        ]
        self._next_id = 4
        self._threshold: float = 0.35
        self._last_alert_generated: Optional[datetime] = None
        
    def set_threshold(self, threshold: float):
        self._threshold = max(0.10, min(0.80, threshold))

    def evaluate_and_generate_alerts(
        self,
        latest_observation: Dict[str, Any],
        latest_forecast: Dict[str, Any],
        solar_wind: Optional[Dict[str, Any]] = None,
        geomagnetic: Optional[Dict[str, Any]] = None
    ) -> List[Dict[str, Any]]:
        prob = latest_forecast.get("probability", 0.0)
        risk = latest_forecast.get("risk_level", "QUIET")
        xrs_b = latest_observation.get("xrs_b", 0.0)
        fl_class = latest_observation.get("flare_class", "")
        now = datetime.now(timezone.utc)
        now_str = now.isoformat()
        
        # Cooldown check (don't create duplicate alerts within 30 minutes)
        if self._last_alert_generated and (now - self._last_alert_generated).total_seconds() < 1800:
            return self._alerts

        # Check high forecast risk
        if prob >= self._threshold and not any(a["alert_type"] == "HIGH_FLARE_PROBABILITY" and not a["acknowledged"] for a in self._alerts):
            severity = "CRITICAL" if prob >= 0.65 else "HIGH" if prob >= 0.50 else "ELEVATED"
            new_alert = {
                "id": self._next_id,
                "alert_type": "HIGH_FLARE_PROBABILITY",
                "severity": severity,
                "message": f"AI Forecaster upgraded risk to {risk}: {prob*100:.1f}% probability of M+ flare in next 24h.",
                "event_time": now_str,
                "acknowledged": False,
                "source": "RandomForest-Calibrated Predictor",
                "mitigation_action": "Advise high-reliability systems of potential sudden ionospheric disturbance (SID)."
            }
            self._next_id += 1
            self._alerts.insert(0, new_alert)
            self._last_alert_generated = now
            
        # Check current flux class
        if fl_class.startswith("X") and not any(a["alert_type"] == "OBSERVED_X_FLARE" and not a["acknowledged"] for a in self._alerts):
            new_alert = {
                "id": self._next_id,
                "alert_type": "OBSERVED_X_FLARE",
                "severity": "CRITICAL",
                "message": f"CRITICAL: Major X-Class Solar Flare ({fl_class}) in progress! Severe HF radio blackout (R3+) on daylight side.",
                "event_time": now_str,
                "acknowledged": False,
                "source": "NOAA GOES Primary XRS",
                "mitigation_action": "Switch aviation trans-oceanic flight control to satellite datalink. Monitor polar cap absorption."
            }
            self._next_id += 1
            self._alerts.insert(0, new_alert)
            self._last_alert_generated = now
            
        # Check Geomagnetic Storm
        if geomagnetic:
            kp = geomagnetic.get("kp_index", 0.0)
            g_scale = geomagnetic.get("g_scale", "G0")
            if kp >= 6.0 and not any(a["alert_type"] == "GEOMAGNETIC_STORM" and not a["acknowledged"] for a in self._alerts):
                new_alert = {
                    "id": self._next_id,
                    "alert_type": "GEOMAGNETIC_STORM",
                    "severity": "HIGH" if kp < 8 else "CRITICAL",
                    "message": f"Geomagnetic Storm alert: Planetary Kp reached {kp:.1f} ({g_scale}). Ground induced current risk on high-latitude grids.",
                    "event_time": now_str,
                    "acknowledged": False,
                    "source": "NOAA SWPC Planetary K-Index",
                    "mitigation_action": "Power grid operators: Engage reactive power reserves. Satellite operators: Track thermospheric drag expansion."
                }
                self._next_id += 1
                self._alerts.insert(0, new_alert)
                self._last_alert_generated = now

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
