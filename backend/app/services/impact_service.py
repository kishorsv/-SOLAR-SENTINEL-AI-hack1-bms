"""
Space Impact Digital Twin & Multi-Sector Risk Engine
SOLAR SENTINEL AI - STARFORGE SW-2 & Operational Decision Support

Implements:
1. Multi-Sector Infrastructure Risk Assessments:
   - HF Radio Communications (D-RAP D-region absorption)
   - GNSS & Positioning (TEC gradients & phase scintillation)
   - Satellite Operations (Atmospheric drag & surface charging)
   - Aviation Space-Weather Awareness (Polar route HF loss & cosmic radiation)
   - Power Infrastructure & GIC (Geomagnetically Induced Currents)
2. Space Impact Digital Twin (Hypothetical Scenario Simulator)
3. Global Impact Geo-Risk Data (Subsolar point, D-RAP sunlit zone, Auroral oval)
"""

import math
from datetime import datetime, timezone, timedelta
from typing import List, Dict, Any, Optional

def calculate_subsolar_coordinates(dt: datetime) -> Dict[str, float]:
    """
    Computes subsolar point (latitude, longitude) for a given UTC timestamp.
    Solar declination (lat) and Greenwich Hour Angle (lon).
    """
    # Day of year
    day_of_year = dt.timetuple().tm_yday
    # Solar declination approximation: delta = -23.44 * cos(360/365 * (N + 10))
    declination = -23.44 * math.cos(math.radians(360.0 / 365.25 * (day_of_year + 10)))
    
    # Subsolar longitude: lon = (12.0 - (UTC hours + UTC minutes/60)) * 15.0
    utc_hours = dt.hour + dt.minute / 60.0 + dt.second / 3600.0
    subsolar_lon = (12.0 - utc_hours) * 15.0
    if subsolar_lon > 180.0:
        subsolar_lon -= 360.0
    elif subsolar_lon < -180.0:
        subsolar_lon += 360.0
        
    return {
        "latitude": round(declination, 2),
        "longitude": round(subsolar_lon, 2)
    }

class ImpactRiskService:
    def __init__(self):
        pass

    def evaluate_live_sector_risks(
        self,
        latest_observation: Dict[str, Any],
        latest_forecast: Dict[str, Any],
        solar_wind: Dict[str, Any],
        geomagnetic: Dict[str, Any]
    ) -> List[Dict[str, Any]]:
        """
        Assesses operational risk across 5 critical modern infrastructure sectors
        using actual live telemetry and calibrated forecast probabilities.
        """
        xrs_b = latest_observation.get("xrs_b", 3.0e-6)
        flare_class = latest_observation.get("flare_class", "C3.0")
        prob_m = latest_forecast.get("probability", 0.18)
        kp = geomagnetic.get("kp_index", 2.33)
        sw_speed = solar_wind.get("speed_km_s", 420.0)
        imf_bz = solar_wind.get("imf_bz_nt", -1.5)
        
        # 1. HF Radio Communications
        # Driven primarily by direct X-ray flux (R-scale)
        if xrs_b >= 1e-4:
            hf_level, hf_score = "SEVERE", 92
            hf_obs = f"Major X-class flare in progress ({flare_class}). Peak flux: {xrs_b:.2e} W/m²."
            hf_drap = "Complete sunlit High-Frequency blackout (1–30 MHz) across entire daylight hemisphere (NOAA R3–R5)."
        elif xrs_b >= 1e-5:
            hf_level, hf_score = "HIGH", 72
            hf_obs = f"Moderate M-class flare in progress ({flare_class}). Peak flux: {xrs_b:.2e} W/m²."
            hf_drap = "Moderate HF degradation (R1–R2) on lower frequencies (3–10 MHz) over sunlit longitudes."
        elif prob_m >= 0.40:
            hf_level, hf_score = "ELEVATED", 52
            hf_obs = f"Elevated 24h M-class flare probability ({prob_m*100:.1f}%), background flux: {flare_class}."
            hf_drap = "Potential sudden ionospheric disturbance (SID) watch for daylight maritime and trans-oceanic communications."
        elif prob_m >= 0.20:
            hf_level, hf_score = "WATCH", 32
            hf_obs = f"Moderate active region volatility, background flux: {flare_class}."
            hf_drap = "Nominal HF propagation with minor localized signal fading."
        else:
            hf_level, hf_score = "NOMINAL", 14
            hf_obs = f"Solar X-ray flux within quiescent background baseline ({flare_class})."
            hf_drap = "Optimal HF radio propagation. Ionospheric D-layer absorption minimal."

        hf_sector = {
            "sector_id": "hf_comms",
            "name": "High-Frequency (HF) Radio Communications",
            "risk_level": hf_level,
            "score": hf_score,
            "impact_mechanism": "Impulsive soft & hard X-rays penetrate to 60-90 km altitude, dramatically ionizing the D-region and absorbing 3-30 MHz radio waves.",
            "physical_driver": "Direct solar X-ray irradiance (0.1–0.8 nm) & EUV",
            "supporting_observations": hf_obs,
            "severity_assumptions": hf_drap,
            "uncertainty_level": "LOW",
            "affected_systems": ["Trans-oceanic aviation air-to-ground radio", "Maritime emergency frequencies", "Defense HF radar links"],
            "monitoring_recommendations": [
                "Monitor NOAA D-RAP real-time absorption maps.",
                "Switch trans-oceanic flights to satellite VHF/datalink backup where available.",
                "Inspect sunlit ionosonde critical frequency (foF2) records."
            ]
        }

        # 2. GNSS & Satellite Navigation
        # Driven by TEC gradients from X-ray bursts and geomagnetic storm scintillation
        if kp >= 7.0 or xrs_b >= 1e-4:
            gnss_level, gnss_score = "HIGH", 80
            gnss_obs = f"Kp={kp:.1f} (Geomagnetic Storm) with flux {flare_class}."
            gnss_text = "Severe ionospheric Total Electron Content (TEC) gradients causing L-band scintillation and multi-meter pseudo-range errors."
        elif kp >= 5.0 or xrs_b >= 1e-5:
            gnss_level, gnss_score = "ELEVATED", 58
            gnss_obs = f"Active geomagnetic conditions (Kp={kp:.1f}), flux: {flare_class}."
            gnss_text = "Moderate phase scintillation at equatorial and auroral latitudes. Dual-frequency precision GNSS degradation."
        elif prob_m >= 0.35:
            gnss_level, gnss_score = "WATCH", 35
            gnss_obs = f"Elevated flare likelihood ({prob_m*100:.1f}%), Kp={kp:.1f}."
            gnss_text = "Standard L1/L2 receiver tracking nominal with potential localized TEC fluctuations on equatorial anomaly crests."
        else:
            gnss_level, gnss_score = "NOMINAL", 12
            gnss_obs = f"Stable ionosphere, Kp={kp:.1f}, quiescent solar flux."
            gnss_text = "Nominal positioning precision (<1 meter RTK/PPP accuracy maintained)."

        gnss_sector = {
            "sector_id": "gnss_navigation",
            "name": "GNSS & Satellite Navigation (GPS/Galileo/GLONASS)",
            "risk_level": gnss_level,
            "score": gnss_score,
            "impact_mechanism": "Solar flare EUV ionization and auroral particle precipitation alter electron density profiles, inducing carrier-phase slip and group delay.",
            "physical_driver": "Ionospheric TEC gradients & small-scale plasma irregularities",
            "supporting_observations": gnss_obs,
            "severity_assumptions": gnss_text,
            "uncertainty_level": "MEDIUM",
            "affected_systems": ["Precision agriculture guidance", "Commercial aviation GPS navigation", "Civil surveying & structural monitoring"],
            "monitoring_recommendations": [
                "Track WAAS/EGNOS ionospheric threat model indicators.",
                "Utilize multi-constellation and multi-frequency receivers to mitigate single-frequency delay errors.",
                "Monitor Rate of TEC Index (ROTI) maps at high latitudes."
            ]
        }

        # 3. Satellite Operations (LEO & GEO)
        # Driven by thermospheric expansion (drag) and solar energetic particles / ring current
        if kp >= 6.0 or sw_speed > 650.0:
            sat_level, sat_score = "HIGH", 78
            sat_obs = f"High solar wind speed ({sw_speed:.0f} km/s) and storm conditions (Kp={kp:.1f})."
            sat_text = "Thermospheric neutral density surge causing severe Low Earth Orbit (LEO) orbital decay and electrostatic discharge risk in GEO."
        elif kp >= 4.5 or xrs_b >= 5e-5:
            sat_level, sat_score = "ELEVATED", 55
            sat_obs = f"Moderate solar wind ({sw_speed:.0f} km/s), Kp={kp:.1f}."
            sat_text = "Elevated orbital drag for constellations below 500 km altitude. Surface charging watch on GEO satellites."
        elif prob_m >= 0.35:
            sat_level, sat_score = "WATCH", 30
            sat_obs = f"Upcoming flare potential ({prob_m*100:.1f}%), quiescent geomagnetic state."
            sat_text = "Standard orbital decay rates. Routine star tracker single-event upset monitoring."
        else:
            sat_level, sat_score = "NOMINAL", 10
            sat_obs = f"Nominal solar wind ({sw_speed:.0f} km/s), stable magnetopause distance (~10 Earth radii)."
            sat_text = "Optimal space operations environment across LEO, MEO, and GEO."

        sat_sector = {
            "sector_id": "satellite_ops",
            "name": "Satellite Operations & Space Assets (LEO / MEO / GEO)",
            "risk_level": sat_level,
            "score": sat_score,
            "impact_mechanism": "Solar UV/EUV heating expands upper thermosphere, increasing neutral drag on LEO satellites. Energetic particles induce internal dielectric charging and single-event upsets (SEU).",
            "physical_driver": "Thermospheric density expansion & solar energetic particle flux",
            "supporting_observations": sat_obs,
            "severity_assumptions": sat_text,
            "uncertainty_level": "MEDIUM",
            "affected_systems": ["LEO constellation ephemeris tracking (Starlink, OneWeb)", "GEO communications satellite attitude control", "Satellite onboard electronics & star trackers"],
            "monitoring_recommendations": [
                "Increase orbital ephemeris recalculation frequency for LEO objects below 450 km.",
                "Review satellite internal telemetry for anomalous Single Event Upsets (SEU).",
                "Monitor GOES >10 MeV and >100 MeV proton flux thresholds."
            ]
        }

        # 4. Aviation Space-Weather Awareness
        # Driven by polar cap absorption (PCA) and high-latitude cosmic radiation
        if kp >= 6.0 or xrs_b >= 1e-4:
            av_level, av_score = "ELEVATED", 68
            av_obs = f"Enhanced geomagnetic activity (Kp={kp:.1f}) with energetic solar flare ({flare_class})."
            av_text = "Advisory for polar route diversions due to loss of backup HF communications and elevated secondary neutron radiation at FL350+."
        elif xrs_b >= 1e-5:
            av_level, av_score = "WATCH", 40
            av_obs = f"M-class flare event, Kp={kp:.1f}."
            av_text = "Shortwave radio fading on trans-Atlantic and trans-Pacific sunlit daylight routes."
        else:
            av_level, av_score = "NOMINAL", 12
            av_obs = "Normal cosmic radiation background, nominal polar HF comms."
            av_text = "Routine operations across global flight corridors."

        aviation_sector = {
            "sector_id": "aviation",
            "name": "Aviation Space-Weather Awareness (Commercial Flight Routes)",
            "risk_level": av_level,
            "score": av_score,
            "impact_mechanism": "Solar energetic protons channeled along open magnetic field lines ionize polar D-region (Polar Cap Absorption), while galactic cosmic ray cascades elevate ionizing dose rates.",
            "physical_driver": "Polar Cap Absorption & Atmospheric neutron cascade radiation",
            "supporting_observations": av_obs,
            "severity_assumptions": av_text,
            "uncertainty_level": "LOW",
            "affected_systems": ["Trans-polar international routes (Asia–North America)", "Crew & passenger cumulative radiation exposure", "Avionics fly-by-wire fault monitors"],
            "monitoring_recommendations": [
                "Consult ICAO Space Weather Advisory Centers (PECASUS / ACAC).",
                "Evaluate flight level step-downs from FL390 to FL310 during confirmed SEP events.",
                "Maintain SATCOM voice connectivity over high-latitude zones."
            ]
        }

        # 5. Power Grid Infrastructure & GIC
        # Driven by geomagnetic storms (rate of change dB/dt) and ground conductivity
        if kp >= 7.0 and (imf_bz < -10.0 or sw_speed > 700.0):
            grid_level, grid_score = "SEVERE", 88
            grid_obs = f"Severe storm conditions: Kp={kp:.1f}, IMF Bz={imf_bz:.1f} nT, Speed={sw_speed:.0f} km/s."
            grid_text = "Strong Geomagnetically Induced Currents (GIC > 50A) in high-latitude transformers. High risk of half-cycle transformer saturation, reactive power absorption, and voltage collapse."
        elif kp >= 5.0:
            grid_level, grid_score = "ELEVATED", 52
            grid_obs = f"Minor-to-moderate geomagnetic storm (Kp={kp:.1f}, G1–G2)."
            grid_text = "Low-level GIC detected in high-latitude electrical networks. Voltage stability maintains nominal tolerances."
        else:
            grid_level, grid_score = "NOMINAL", 8
            grid_obs = f"Geomagnetically quiet (Kp={kp:.1f}, Bz={imf_bz:.1f} nT)."
            grid_text = "Ground induced current negligible (<2A). Grid operating with full stability."

        grid_sector = {
            "sector_id": "power_grid",
            "name": "Electric Power Transmission & High-Voltage Grids",
            "risk_level": grid_level,
            "score": grid_score,
            "impact_mechanism": "Rapid geomagnetic field fluctuations (dB/dt) induce quasi-DC electric fields in conductive Earth crust, driving currents into grounded star-point transformer neutrals.",
            "physical_driver": "Geomagnetic field rate of change (dB/dt) & regional ground resistivity",
            "supporting_observations": grid_obs,
            "severity_assumptions": grid_text,
            "uncertainty_level": "MEDIUM",
            "affected_systems": ["High-voltage transmission line autotransformers", "Protective relay tripping circuits", "Long metallic pipelines (accelerated casing corrosion)"],
            "monitoring_recommendations": [
                "Monitor real-time ground magnetometer dB/dt stations (USGS / Intermagnet).",
                "Track neutral ground direct current (GIC) sensors on 400kV/500kV substations.",
                "Maintain reactive power reserve margins in northern latitude balancing authorities."
            ]
        }

        return [hf_sector, gnss_sector, sat_sector, aviation_sector, grid_sector]

    def get_digital_twin_scenarios(self) -> List[Dict[str, Any]]:
        """
        Returns pre-calibrated scientifically grounded scenario models for the Digital Twin simulator.
        Clearly marked as SIMULATION.
        """
        scenarios = [
            {
                "scenario_id": "sim_m_class_flare",
                "title": "M5.5 Solar Flare Impulsive Eruption",
                "category": "M_FLARE",
                "is_simulation": True,
                "assumed_flare_class": "M5.5",
                "assumed_kp": 3.0,
                "assumed_solar_wind_speed": 430.0,
                "assumed_imf_bz": -2.0,
                "description": "Simulates an isolated energetic M5.5 impulsive solar flare from an active region near disk center, without an associated major coronal mass ejection.",
                "physical_mechanism": "Prompt soft/hard X-ray flash reaching 1 AU in 8.3 minutes. Immediate ionization of sunlit ionospheric D-region. Secondary UV heating.",
                "known_physics": [
                    "X-rays increase electron density in 60-90 km altitude by 2-3 orders of magnitude.",
                    "Higher frequencies (above 25 MHz) experience modest attenuation, lower HF (3-10 MHz) suffers deep fades."
                ],
                "unknowns_and_uncertainties": [
                    "Exact duration of impulsive vs gradual thermal phase.",
                    "Local ionospheric recombination rate influenced by seasonal neutral atmosphere composition."
                ],
                "required_data_sources": ["NOAA GOES XRS-A/XRS-B photometers", "Global Ionosonde Network", "D-RAP model"],
                "sector_impacts": [
                    {
                        "sector_id": "hf_comms",
                        "name": "High-Frequency Radio",
                        "risk_level": "HIGH",
                        "score": 75,
                        "impact_mechanism": "D-region absorption peak",
                        "physical_driver": "X-ray irradiance",
                        "supporting_observations": "Simulated M5.5 flare (5.5e-5 W/m²)",
                        "severity_assumptions": "R2 Moderate Radio Blackout on daylight side for 30–60 minutes.",
                        "uncertainty_level": "LOW",
                        "monitoring_recommendations": ["Switch to SATCOM", "Monitor absorption decay curve"],
                        "affected_systems": ["Trans-oceanic HF ATC", "Emergency responders"]
                    },
                    {
                        "sector_id": "gnss_navigation",
                        "name": "GNSS Navigation",
                        "risk_level": "WATCH",
                        "score": 38,
                        "impact_mechanism": "Sudden TEC increase",
                        "physical_driver": "Photo-ionization",
                        "supporting_observations": "Rapid dTEC/dt burst",
                        "severity_assumptions": "Minor 1-2m single frequency position errors.",
                        "uncertainty_level": "MEDIUM",
                        "monitoring_recommendations": ["Enable dual-frequency mode"],
                        "affected_systems": ["Standard civilian GPS receivers"]
                    }
                ],
                "recommended_mitigations": [
                    "Aviation: Advise polar/trans-oceanic flights of temporary HF degradation.",
                    "Maritime: Rely on satellite VHF datalinks."
                ]
            },
            {
                "scenario_id": "sim_x_class_flare",
                "title": "X10.0 Super-Flare & Prompt Radiation Storm",
                "category": "X_FLARE",
                "is_simulation": True,
                "assumed_flare_class": "X10.0",
                "assumed_kp": 4.5,
                "assumed_solar_wind_speed": 550.0,
                "assumed_imf_bz": -4.0,
                "description": "Simulates a massive X10.0 extreme solar flare eruption. Extreme X-ray pulse combined with prompt relativistic solar energetic protons (SEPs).",
                "physical_mechanism": "Intense X-ray irradiance (>1.0e-3 W/m²) combined with magnetically connected SEP shock acceleration reaching Earth within 30-60 minutes.",
                "known_physics": [
                    "Complete wideband absorption of HF signals (R4-R5) over entire sunlit hemisphere.",
                    "Polar Cap Absorption (PCA) blackout as SEPs penetrate magnetic polar funnels.",
                    "Astronaut and passenger high-altitude radiation exposure surge."
                ],
                "unknowns_and_uncertainties": [
                    "Magnetic connectivity (Parker spiral curvature) to the flare footpoint.",
                    "Hardness of proton energy spectrum (>100 MeV vs >10 MeV ratio)."
                ],
                "required_data_sources": ["GOES XRS", "GOES EPS Proton Spectrometer", "Neutron Monitor Network"],
                "sector_impacts": [
                    {
                        "sector_id": "hf_comms",
                        "name": "High-Frequency Radio",
                        "risk_level": "SEVERE",
                        "score": 96,
                        "impact_mechanism": "Extreme ionization across all ionospheric layers",
                        "physical_driver": "Extreme soft/hard X-ray flux",
                        "supporting_observations": "Simulated X10.0 flare",
                        "severity_assumptions": "R4–R5 Extreme Radio Blackout lasting multiple hours.",
                        "uncertainty_level": "LOW",
                        "monitoring_recommendations": ["Total reliance on SATCOM", "Issue immediate airspace advisory"],
                        "affected_systems": ["All daylight and polar HF communication"]
                    },
                    {
                        "sector_id": "aviation",
                        "name": "Aviation Space Weather",
                        "risk_level": "HIGH",
                        "score": 85,
                        "impact_mechanism": "Solar Energetic Proton flux & Polar Cap Absorption",
                        "physical_driver": "High-energy protons (>50 MeV)",
                        "supporting_observations": "Simulated S3+ Radiation Storm",
                        "severity_assumptions": "Aviation polar route flights must divert to lower latitudes to avoid radiation and communications loss.",
                        "uncertainty_level": "LOW",
                        "monitoring_recommendations": ["Reroute high-latitude flights below 60° geomagnetic latitude", "Descend flight levels"],
                        "affected_systems": ["High-altitude commercial flights", "Polar routing"]
                    }
                ],
                "recommended_mitigations": [
                    "Issue global aviation space weather warnings.",
                    "Place satellites in safe hold mode if proton event reaches S3 threshold.",
                    "Postpone extravehicular activities (EVAs) for ISS astronauts."
                ]
            },
            {
                "scenario_id": "sim_cme_geomagnetic_storm",
                "title": "Fast Halo CME Impact & Severe G4 Geomagnetic Storm",
                "category": "GEOMAGNETIC_STORM",
                "is_simulation": True,
                "assumed_flare_class": "M3.2",
                "assumed_kp": 8.33,
                "assumed_solar_wind_speed": 820.0,
                "assumed_imf_bz": -18.5,
                "description": "Simulates arrival of an Earth-directed interplanetary coronal mass ejection (ICME) traveling at 1,500 km/s, with sustained strongly southward magnetic field (Bz = -18.5 nT).",
                "physical_mechanism": "Strong dayside magnetic reconnection compresses magnetopause to within 5.5 Earth radii (inside GEO orbit). Intense auroral electrojets and ring current escalation.",
                "known_physics": [
                    "Dayside magnetopause compression exposes GEO spacecraft to raw interplanetary solar wind.",
                    "Massive auroral electrojets generate strong ground geoelectric fields (dB/dt > 100 nT/min).",
                    "Major Joule heating expands the neutral thermosphere, doubling or tripling orbital drag on LEO satellites."
                ],
                "unknowns_and_uncertainties": [
                    "Internal magnetic cloud orientation and Bz rotation profile.",
                    "Local 3D ground conductivity variations governing transformer GIC susceptibility."
                ],
                "required_data_sources": ["DSCOVR Solar Wind Plasma/MAG", "NOAA WSA-Enlil Solar Wind Model", "Global Magnetometer Arrays"],
                "sector_impacts": [
                    {
                        "sector_id": "power_grid",
                        "name": "Electric Power Grids",
                        "risk_level": "SEVERE",
                        "score": 92,
                        "impact_mechanism": "Geomagnetically Induced Currents (GIC) from dB/dt",
                        "physical_driver": "Rapid magnetic field time-derivative",
                        "supporting_observations": "Simulated Kp=8.33 (G4 Severe Storm)",
                        "severity_assumptions": "Widespread voltage regulation issues; protective relay tripping; transformer overheating risk.",
                        "uncertainty_level": "MEDIUM",
                        "monitoring_recommendations": ["Dispatch reactive power reserves", "Disconnect non-essential lines", "Monitor neutral currents"],
                        "affected_systems": ["High-voltage transmission grids", "EHV transformers"]
                    },
                    {
                        "sector_id": "satellite_ops",
                        "name": "Satellite Operations",
                        "risk_level": "SEVERE",
                        "score": 88,
                        "impact_mechanism": "Severe neutral density surge & magnetopause crossing",
                        "physical_driver": "Thermospheric heating & energetic electron injection",
                        "supporting_observations": "Simulated solar wind speed 820 km/s",
                        "severity_assumptions": "Drastic loss of altitude for low-orbit satellites; high risk of internal deep dielectric discharge.",
                        "uncertainty_level": "LOW",
                        "monitoring_recommendations": ["Conduct collision avoidance sweeps", "Disable high-voltage payloads"],
                        "affected_systems": ["LEO megaconstellations", "GEO telecommunications"]
                    }
                ],
                "recommended_mitigations": [
                    "Power operators: Pre-emptively engage shunt capacitor banks and reduce transformer loading.",
                    "Satellite flight dynamics teams: Update drag ephemerides every 4 hours.",
                    "Pipeline operators: Monitor cathodic protection voltages for corrosion prevention."
                ]
            }
        ]
        return scenarios

    def simulate_custom_scenario(
        self,
        flare_class: str,
        kp_index: float,
        solar_wind_speed: float,
        imf_bz: float
    ) -> Dict[str, Any]:
        """
        Runs physics-driven simulation on user-defined space weather parameters.
        Returns full sector assessment and impact mechanisms.
        """
        # Parse flare class to approximate flux
        flare_upper = flare_class.upper().strip()
        if flare_upper.startswith("X"):
            num = float(flare_upper[1:] or 1.0)
            flux = num * 1e-4
        elif flare_upper.startswith("M"):
            num = float(flare_upper[1:] or 1.0)
            flux = num * 1e-5
        elif flare_upper.startswith("C"):
            num = float(flare_upper[1:] or 1.0)
            flux = num * 1e-6
        else:
            flux = 5.0e-7

        mock_obs = {"xrs_b": flux, "flare_class": flare_class}
        mock_forecast = {"probability": min(1.0, flux / 5e-5)}
        mock_sw = {"speed_km_s": solar_wind_speed, "imf_bz_nt": imf_bz}
        mock_geo = {"kp_index": kp_index}

        sectors = self.evaluate_live_sector_risks(
            latest_observation=mock_obs,
            latest_forecast=mock_forecast,
            solar_wind=mock_sw,
            geomagnetic=mock_geo
        )

        overall_score = max(s["score"] for s in sectors)
        overall_risk = "SEVERE" if overall_score >= 80 else "HIGH" if overall_score >= 65 else "ELEVATED" if overall_score >= 45 else "WATCH" if overall_score >= 25 else "NOMINAL"

        return {
            "scenario_id": f"custom_sim_{datetime.now().strftime('%H%M%S')}",
            "title": f"Custom Space Weather Scenario ({flare_class}, Kp={kp_index:.1f})",
            "category": "CUSTOM",
            "is_simulation": True,
            "assumed_flare_class": flare_class,
            "assumed_kp": kp_index,
            "assumed_solar_wind_speed": solar_wind_speed,
            "assumed_imf_bz": imf_bz,
            "overall_risk": overall_risk,
            "overall_score": overall_score,
            "description": f"User-parameterized simulation testing concurrent effects of an {flare_class} solar flare with solar wind speed of {solar_wind_speed:.0f} km/s and Kp index of {kp_index:.1f}.",
            "sector_impacts": sectors,
            "physical_mechanism": "Coupled electromagnetic and magnetospheric interaction: Direct X-ray irradiance ionizing sunlit D-region combined with solar wind dynamic pressure compression and geomagnetic field disturbance.",
            "known_physics": [
                "X-ray effects scale logarithmically with irradiance on daylight side.",
                "Geomagnetic storm intensity depends critically on negative IMF Bz (southward reconnection).",
                "Thermospheric neutral drag scales with solar wind dynamic pressure and auroral Joule heating."
            ],
            "unknowns_and_uncertainties": [
                "Local atmospheric composition and neutral wind currents.",
                "Substorm injection timings and localized ground impedance structure."
            ],
            "required_data_sources": [
                "NOAA SWPC GOES-16/18 XRS",
                "DSCOVR/ACE L1 Solar Wind",
                "USGS & Intermagnet Magnetometer Stations"
            ],
            "recommended_mitigations": [
                "Cross-check simulated parameters against live real-time observation feeds.",
                "Ensure backup communications are active on affected daylight or polar sectors."
            ]
        }

    def get_global_map_geo_data(
        self,
        latest_observation: Dict[str, Any],
        geomagnetic: Dict[str, Any],
        is_simulation: bool = False,
        sim_flare_class: Optional[str] = None,
        sim_kp: Optional[float] = None
    ) -> Dict[str, Any]:
        """
        Computes geographic space-weather projection data:
        - Subsolar point (latitude/longitude where sun is directly overhead)
        - D-Region Absorption (D-RAP) sunlit absorption extent
        - Auroral oval latitude boundaries as a function of Kp
        - Hotspots of critical infrastructure exposure
        """
        now = datetime.now(timezone.utc)
        subsolar = calculate_subsolar_coordinates(now)
        
        kp = sim_kp if is_simulation and isinstance(sim_kp, (int, float)) else geomagnetic.get("kp_index", 2.33)
        xrs_b = latest_observation.get("xrs_b", 3.0e-6)
        
        if is_simulation and isinstance(sim_flare_class, str):
            cl = sim_flare_class.upper()
            if cl.startswith("X"):
                xrs_b = float(cl[1:] or 1.0) * 1e-4
            elif cl.startswith("M"):
                xrs_b = float(cl[1:] or 1.0) * 1e-5
            elif cl.startswith("C"):
                xrs_b = float(cl[1:] or 1.0) * 1e-6
                
        # D-RAP absorption at 10 MHz approx: A(dB) ~ 10 * sqrt(flux_b / 1e-6)
        absorption_db = min(35.0, round(8.5 * math.sqrt(max(1e-9, xrs_b) / 1e-6), 1))
        highest_affected_freq_mhz = min(35.0, round(5.0 * math.sqrt(max(1e-9, xrs_b) / 1e-6) * 2.5, 1))

        # Auroral oval magnetic latitude boundary: approx 68 - 2.0 * Kp
        auroral_min_lat = max(48.0, round(67.0 - 1.8 * kp, 1))
        auroral_max_lat = min(82.0, round(78.0 - 0.8 * kp, 1))
        
        # Determine hotspots
        hotspots = [
            {
                "id": "subsolar_peak",
                "name": "Sub-Solar Peak Absorption",
                "latitude": subsolar["latitude"],
                "longitude": subsolar["longitude"],
                "type": "RADIO_BLACKOUT_EPICENTER",
                "severity": "CRITICAL" if absorption_db > 15 else "ELEVATED" if absorption_db > 5 else "NOMINAL",
                "description": f"Sun directly overhead (zenith). Maximum ionospheric D-region absorption ({absorption_db} dB at 10 MHz)."
            },
            {
                "id": "north_auroral_zone",
                "name": "Northern Auroral Electrojet Corridor",
                "latitude": auroral_min_lat + 2.0,
                "longitude": -45.0, # Greenland / North Atlantic
                "type": "GEOMAGNETIC_GIC_RISK",
                "severity": "HIGH" if kp >= 6.0 else "ELEVATED" if kp >= 4.5 else "NOMINAL",
                "description": f"Intense electrojet currents. High risk for trans-Atlantic flight HF radio and sub-surface GIC (Kp={kp:.1f})."
            },
            {
                "id": "polar_aviation_corridor",
                "name": "Arctic Aviation Polar Crossing",
                "latitude": 75.0,
                "longitude": 10.0,
                "type": "POLAR_CAP_ABSORPTION",
                "severity": "HIGH" if xrs_b >= 1e-4 or kp >= 6.5 else "WATCH",
                "description": "Cross-polar commercial air routes. Subject to energetic particle access and HF loss."
            }
        ]

        return {
            "timestamp": now.isoformat(),
            "is_simulation": is_simulation,
            "subsolar_latitude": subsolar["latitude"],
            "subsolar_longitude": subsolar["longitude"],
            "sunlit_absorption_db": absorption_db,
            "max_d_rap_frequency_mhz": highest_affected_freq_mhz,
            "auroral_oval_lat_min": auroral_min_lat,
            "auroral_oval_lat_max": auroral_max_lat,
            "satellites_exposed_count": int(round(14 + kp * 4.5)),
            "high_risk_aviation_routes": ["Polar 1 (EWR-HKG)", "Polar 3 (ORD-PEK)", "North Atlantic Track Zulu"],
            "geo_hotspots": hotspots
        }

impact_service = ImpactRiskService()
