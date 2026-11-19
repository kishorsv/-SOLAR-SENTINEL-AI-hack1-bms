import React, { useState, useEffect } from 'react';
import {
  Globe,
  Radio,
  Layers,
  Eye,
  EyeOff,
  Navigation,
  Compass,
  AlertTriangle,
  Info,
  MapPin,
  Satellite,
  Plane,
  Zap,
  RefreshCw,
  Sun
} from 'lucide-react';
import { GlobalMapGeoData } from '../types';
import { fetchGlobalMapGeoData } from '../services/api';

export const GlobalImpactMap: React.FC = () => {
  const [geoData, setGeoData] = useState<GlobalMapGeoData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isSimMode, setIsSimMode] = useState<boolean>(false);
  const [simFlare, setSimFlare] = useState<string>('X2.0');
  const [simKp, setSimKp] = useState<number>(6.5);
  const [selectedHotspot, setSelectedHotspot] = useState<any | null>(null);

  // Layer Visibility Toggles
  const [showDrap, setShowDrap] = useState<boolean>(true);
  const [showAuroral, setShowAuroral] = useState<boolean>(true);
  const [showSatellites, setShowSatellites] = useState<boolean>(true);
  const [showAviation, setShowAviation] = useState<boolean>(true);
  const [showHotspots, setShowHotspots] = useState<boolean>(true);

  useEffect(() => {
    loadMapData();
  }, [isSimMode, simFlare, simKp]);

  const loadMapData = async () => {
    setLoading(true);
    try {
      const data = await fetchGlobalMapGeoData(isSimMode, simFlare, simKp);
      setGeoData(data);
      if (data.geo_hotspots.length > 0 && !selectedHotspot) {
        setSelectedHotspot(data.geo_hotspots[0]);
      }
    } catch (err) {
      console.error('Failed loading map geo data', err);
    } finally {
      setLoading(false);
    }
  };

  // Convert lat/lon to SVG 2D equirectangular coordinates (width 800, height 400)
  const projectCoordinates = (lat: number, lon: number) => {
    const x = ((lon + 180) / 360) * 800;
    const y = ((90 - lat) / 180) * 400;
    return { x, y };
  };

  const subsolarProj = geoData
    ? projectCoordinates(geoData.subsolar_latitude, geoData.subsolar_longitude)
    : { x: 400, y: 200 };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto text-[#F8FAFC] font-sans">
      {/* Title Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[rgba(148,163,184,0.14)] pb-5">
        <div>
          <div className="flex items-center gap-3">
            <Globe className="w-6 h-6 text-[#4DA3FF]" />
            <h1 className="text-2xl font-bold tracking-tight text-[#F8FAFC]">
              Global Impact Intelligence Map
            </h1>
            <span
              className={`text-[10px] font-mono px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wide border ${
                isSimMode
                  ? 'bg-rose-500/20 text-rose-400 border-rose-500/40'
                  : 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
              }`}
            >
              {isSimMode ? 'SIMULATION OVERLAY' : 'LIVE TELEMETRY PROJECTION'}
            </span>
          </div>
          <p className="text-xs text-[#94A3B8] font-mono mt-1">
            Real-time geospatial modeling of ionospheric D-region absorption, auroral electrojets, and orbital exposure
          </p>
        </div>

        {/* Live vs Simulation Toggle */}
        <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-[#0B1224] border border-[rgba(148,163,184,0.16)] text-xs font-mono">
          <button
            onClick={() => setIsSimMode(false)}
            className={`px-3 py-1.5 rounded-xl transition-all ${
              !isSimMode
                ? 'bg-[#4DA3FF]/20 text-[#4DA3FF] font-bold border border-[#4DA3FF]/40 shadow-[0_0_12px_rgba(77,163,255,0.2)]'
                : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            Live Reality
          </button>
          <button
            onClick={() => setIsSimMode(true)}
            className={`px-3 py-1.5 rounded-xl transition-all ${
              isSimMode
                ? 'bg-rose-500/20 text-rose-400 font-bold border border-rose-500/40 shadow-[0_0_12px_rgba(244,63,94,0.2)]'
                : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            Simulation Lab
          </button>
        </div>
      </div>

      {/* Simulation Controls when in Sim Mode */}
      {isSimMode && (
        <div className="p-4 rounded-2xl bg-[#0B1224] border border-rose-500/30 flex flex-wrap items-center justify-between gap-4 text-xs font-mono">
          <div className="flex items-center gap-2 text-rose-400 font-bold">
            <AlertTriangle className="w-4 h-4" />
            <span>Simulated Space Weather Parameters:</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-[#94A3B8]">Simulated Flare:</span>
              <select
                value={simFlare}
                onChange={(e) => setSimFlare(e.target.value)}
                className="bg-[#070B16] border border-[rgba(148,163,184,0.2)] rounded-lg px-2 py-1 text-[#FF8A32] font-bold text-xs"
              >
                <option value="M2.0">M2.0 Flare</option>
                <option value="M5.5">M5.5 Flare</option>
                <option value="X1.0">X1.0 Flare</option>
                <option value="X5.0">X5.0 Flare</option>
                <option value="X10.0">X10.0 Extreme</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[#94A3B8]">Simulated Kp:</span>
              <select
                value={simKp}
                onChange={(e) => setSimKp(parseFloat(e.target.value))}
                className="bg-[#070B16] border border-[rgba(148,163,184,0.2)] rounded-lg px-2 py-1 text-[#4DA3FF] font-bold text-xs"
              >
                <option value={3.0}>Kp=3.0 (Quiet)</option>
                <option value={5.0}>Kp=5.0 (G1 Minor)</option>
                <option value={6.5}>Kp=6.5 (G2 Moderate)</option>
                <option value={8.0}>Kp=8.0 (G4 Severe)</option>
                <option value={9.0}>Kp=9.0 (G5 Extreme)</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Main Interactive Map Canvas & Layers */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* SVG World Map Viewport (3 cols) */}
        <div className="lg:col-span-3 glass-panel p-4 rounded-3xl border border-[rgba(148,163,184,0.16)] space-y-4">
          <div className="flex items-center justify-between border-b border-[rgba(148,163,184,0.1)] pb-3">
            <div className="flex items-center gap-2 text-xs font-mono text-[#94A3B8]">
              <Compass className="w-3.5 h-3.5 text-[#4DA3FF]" />
              <span>Equirectangular Cylindrical Projection (WGS84 Normalized)</span>
            </div>
            {geoData && (
              <span className="text-[10px] font-mono text-[#FF8A32]">
                Subsolar: {geoData.subsolar_latitude}°N, {geoData.subsolar_longitude}°E
              </span>
            )}
          </div>

          {/* SVG Map Container */}
          <div className="relative w-full aspect-[2/1] bg-[#070B16] rounded-2xl overflow-hidden border border-[rgba(148,163,184,0.14)] shadow-inner">
            <svg
              viewBox="0 0 800 400"
              className="w-full h-full select-none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                {/* Radial gradient for Sunlit D-RAP Radio Blackout */}
                <radialGradient
                  id="drapGlow"
                  cx="50%"
                  cy="50%"
                  r="50%"
                  fx="50%"
                  fy="50%"
                >
                  <stop offset="0%" stopColor="#FF8A32" stopOpacity="0.45" />
                  <stop offset="50%" stopColor="#FF8A32" stopOpacity="0.25" />
                  <stop offset="85%" stopColor="#4DA3FF" stopOpacity="0.10" />
                  <stop offset="100%" stopColor="#070B16" stopOpacity="0.0" />
                </radialGradient>

                {/* Auroral Oval Gradient */}
                <linearGradient id="auroraGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#10B981" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#10B981" stopOpacity="0.05" />
                </linearGradient>
              </defs>

              {/* Grid Lines (Latitudes & Longitudes) */}
              {[-60, -30, 0, 30, 60].map((lat) => {
                const y = ((90 - lat) / 180) * 400;
                return (
                  <line
                    key={`lat-${lat}`}
                    x1="0"
                    y1={y}
                    x2="800"
                    y2={y}
                    stroke="rgba(148, 163, 184, 0.12)"
                    strokeDasharray={lat === 0 ? 'none' : '3,3'}
                    strokeWidth={lat === 0 ? '1.5' : '0.8'}
                  />
                );
              })}
              {[-120, -60, 0, 60, 120].map((lon) => {
                const x = ((lon + 180) / 360) * 800;
                return (
                  <line
                    key={`lon-${lon}`}
                    x1={x}
                    y1="0"
                    x2={x}
                    y2="400"
                    stroke="rgba(148, 163, 184, 0.10)"
                    strokeDasharray="3,3"
                    strokeWidth="0.8"
                  />
                );
              })}

              {/* Simplified Geometric Continents Outline */}
              <g fill="#111B30" stroke="rgba(148, 163, 184, 0.25)" strokeWidth="0.75">
                {/* North America */}
                <path d="M 120 70 L 260 70 L 250 140 L 210 180 L 170 190 L 130 140 Z" />
                {/* South America */}
                <path d="M 230 200 L 300 240 L 280 340 L 230 360 L 220 250 Z" />
                {/* Europe */}
                <path d="M 370 70 L 460 70 L 450 140 L 380 140 Z" />
                {/* Africa */}
                <path d="M 380 150 L 470 160 L 480 260 L 430 330 L 380 260 Z" />
                {/* Asia */}
                <path d="M 470 60 L 700 70 L 680 170 L 590 220 L 520 180 L 480 140 Z" />
                {/* Australia */}
                <path d="M 620 250 L 720 260 L 700 330 L 630 320 Z" />
                {/* Greenland */}
                <path d="M 290 40 L 360 45 L 340 85 L 290 75 Z" />
              </g>

              {/* LAYER 1: Sunlit D-RAP Radio Blackout Absorption Zone */}
              {showDrap && geoData && (
                <g>
                  {/* Sunlit Absorption Disk */}
                  <ellipse
                    cx={subsolarProj.x}
                    cy={subsolarProj.y}
                    rx="190"
                    ry="170"
                    fill="url(#drapGlow)"
                  />
                  {/* Subsolar Center Point */}
                  <circle
                    cx={subsolarProj.x}
                    cy={subsolarProj.y}
                    r="8"
                    fill="#FF8A32"
                    stroke="#F8FAFC"
                    strokeWidth="2"
                    className="animate-pulse"
                  />
                  <text
                    x={subsolarProj.x + 12}
                    y={subsolarProj.y + 4}
                    fill="#FF8A32"
                    fontSize="10"
                    fontFamily="monospace"
                    fontWeight="bold"
                  >
                    Zenith ({geoData.sunlit_absorption_db} dB)
                  </text>
                </g>
              )}

              {/* LAYER 2: Auroral Oval Belts (Northern & Southern) */}
              {showAuroral && geoData && (
                <g>
                  {/* North Auroral Oval Belt */}
                  <rect
                    x="0"
                    y={((90 - geoData.auroral_oval_lat_max) / 180) * 400}
                    width="800"
                    height={((geoData.auroral_oval_lat_max - geoData.auroral_oval_lat_min) / 180) * 400}
                    fill="url(#auroraGrad)"
                    stroke="#10B981"
                    strokeWidth="0.8"
                    strokeDasharray="4,4"
                  />
                  {/* South Auroral Oval Belt */}
                  <rect
                    x="0"
                    y={((90 - (-geoData.auroral_oval_lat_min)) / 180) * 400}
                    width="800"
                    height={((geoData.auroral_oval_lat_max - geoData.auroral_oval_lat_min) / 180) * 400}
                    fill="url(#auroraGrad)"
                    stroke="#10B981"
                    strokeWidth="0.8"
                    strokeDasharray="4,4"
                  />
                  <text
                    x="20"
                    y={((90 - geoData.auroral_oval_lat_max) / 180) * 400 - 4}
                    fill="#10B981"
                    fontSize="9"
                    fontFamily="monospace"
                  >
                    Northern Auroral Oval Boundary ({geoData.auroral_oval_lat_min}°N - {geoData.auroral_oval_lat_max}°N)
                  </text>
                </g>
              )}

              {/* LAYER 3: Trans-Polar Aviation Routes */}
              {showAviation && (
                <g stroke="#F59E0B" strokeWidth="1.5" strokeDasharray="3,3" fill="none">
                  {/* Polar 1: EWR (New York) to HKG (Hong Kong) via North Pole */}
                  <path d="M 220 110 Q 400 20 620 150" />
                  {/* North Atlantic Zulu track */}
                  <path d="M 240 100 Q 330 65 410 85" />
                  <text x="360" y="35" fill="#F59E0B" fontSize="8" fontFamily="monospace">
                    POLAR-1 CORRIDOR (PCA RISK)
                  </text>
                </g>
              )}

              {/* LAYER 4: Satellite Constellation Tracks */}
              {showSatellites && (
                <g stroke="#38BDF8" strokeWidth="1" strokeDasharray="5,5" fill="none">
                  {/* LEO Polar 98° inclination orbit */}
                  <path d="M 150 0 L 250 400" />
                  <path d="M 450 0 L 550 400" />
                  {/* ISS 51.6° orbit */}
                  <path d="M 0 160 Q 200 80 400 160 T 800 160" />
                  <circle cx="200" cy="120" r="4" fill="#38BDF8" />
                  <text x="210" y="123" fill="#38BDF8" fontSize="8" fontFamily="monospace">
                    ISS-Alpha (Z=418km)
                  </text>
                </g>
              )}

              {/* LAYER 5: Hotspot Markers */}
              {showHotspots &&
                geoData &&
                geoData.geo_hotspots.map((hs) => {
                  const p = projectCoordinates(hs.latitude, hs.longitude);
                  const isSelected = selectedHotspot?.id === hs.id;
                  return (
                    <g
                      key={hs.id}
                      className="cursor-pointer"
                      onClick={() => setSelectedHotspot(hs)}
                    >
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r={isSelected ? '10' : '6'}
                        fill={
                          hs.severity === 'CRITICAL'
                            ? '#EF4444'
                            : hs.severity === 'HIGH'
                            ? '#FF8A32'
                            : '#4DA3FF'
                        }
                        stroke="#F8FAFC"
                        strokeWidth="1.5"
                      />
                      <text
                        x={p.x + 8}
                        y={p.y - 4}
                        fill="#F8FAFC"
                        fontSize="9"
                        fontFamily="monospace"
                        fontWeight="bold"
                      >
                        {hs.name}
                      </text>
                    </g>
                  );
                })}
            </svg>
          </div>

          {/* Interactive Layer Toggles Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-2xl bg-[#0B1224] border border-[rgba(148,163,184,0.12)] text-xs font-mono">
            <span className="text-[#94A3B8] text-[11px] font-bold uppercase">Layer Controls:</span>
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => setShowDrap(!showDrap)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] transition-all ${
                  showDrap
                    ? 'bg-[#FF8A32]/20 text-[#FF8A32] border-[#FF8A32]/40'
                    : 'bg-[#070B16] text-[#94A3B8]/60 border-[rgba(148,163,184,0.1)]'
                }`}
              >
                <Radio className="w-3 h-3" />
                <span>D-RAP Blackout</span>
              </button>

              <button
                onClick={() => setShowAuroral(!showAuroral)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] transition-all ${
                  showAuroral
                    ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                    : 'bg-[#070B16] text-[#94A3B8]/60 border-[rgba(148,163,184,0.1)]'
                }`}
              >
                <Compass className="w-3 h-3" />
                <span>Auroral Oval</span>
              </button>

              <button
                onClick={() => setShowSatellites(!showSatellites)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] transition-all ${
                  showSatellites
                    ? 'bg-[#4DA3FF]/20 text-[#4DA3FF] border-[#4DA3FF]/40'
                    : 'bg-[#070B16] text-[#94A3B8]/60 border-[rgba(148,163,184,0.1)]'
                }`}
              >
                <Satellite className="w-3 h-3" />
                <span>Satellite Orbits</span>
              </button>

              <button
                onClick={() => setShowAviation(!showAviation)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] transition-all ${
                  showAviation
                    ? 'bg-amber-500/20 text-amber-400 border-amber-500/40'
                    : 'bg-[#070B16] text-[#94A3B8]/60 border-[rgba(148,163,184,0.1)]'
                }`}
              >
                <Plane className="w-3 h-3" />
                <span>Polar Aviation</span>
              </button>

              <button
                onClick={() => setShowHotspots(!showHotspots)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] transition-all ${
                  showHotspots
                    ? 'bg-[#A78BFA]/20 text-[#A78BFA] border-[#A78BFA]/40'
                    : 'bg-[#070B16] text-[#94A3B8]/60 border-[rgba(148,163,184,0.1)]'
                }`}
              >
                <MapPin className="w-3 h-3" />
                <span>Hotspots</span>
              </button>
            </div>
          </div>
        </div>

        {/* Hotspot & Telemetry Dossier Panel (1 col) */}
        <div className="space-y-4">
          {/* Selected Hotspot Card */}
          <div className="glass-panel p-5 rounded-3xl border border-[rgba(148,163,184,0.16)] space-y-4">
            <h3 className="text-xs font-bold font-mono uppercase tracking-wider text-[#FF8A32] flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              <span>Geographic Risk Hotspot</span>
            </h3>

            {selectedHotspot ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-[#F8FAFC]">{selectedHotspot.name}</h4>
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold border ${
                      selectedHotspot.severity === 'CRITICAL'
                        ? 'bg-rose-500/20 text-rose-400 border-rose-500/40'
                        : selectedHotspot.severity === 'HIGH'
                        ? 'bg-[#FF8A32]/20 text-[#FF8A32] border-[#FF8A32]/40'
                        : 'bg-[#4DA3FF]/20 text-[#4DA3FF] border-[#4DA3FF]/40'
                    }`}
                  >
                    {selectedHotspot.severity}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-[#070B16] border border-[rgba(148,163,184,0.12)] text-xs font-mono space-y-1 text-[#94A3B8]">
                  <div>Coordinates: <span className="text-[#F8FAFC]">{selectedHotspot.latitude}°N, {selectedHotspot.longitude}°E</span></div>
                  <div>Category: <span className="text-[#4DA3FF]">{selectedHotspot.type}</span></div>
                </div>

                <p className="text-xs text-[#94A3B8] leading-relaxed">
                  {selectedHotspot.description}
                </p>
              </div>
            ) : (
              <p className="text-xs text-[#94A3B8]">Click any map node to inspect coordinates.</p>
            )}
          </div>

          {/* D-RAP Physics Telemetry */}
          {geoData && (
            <div className="glass-panel p-5 rounded-3xl border border-[rgba(148,163,184,0.16)] space-y-3 font-mono text-xs">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#4DA3FF] flex items-center gap-2">
                <Radio className="w-4 h-4" />
                <span>D-RAP Absorption Metrics</span>
              </h3>

              <div className="space-y-2">
                <div className="p-2.5 rounded-xl bg-[#070B16] border border-[rgba(148,163,184,0.1)] flex justify-between">
                  <span className="text-[#94A3B8]">10 MHz Absorption:</span>
                  <span className="text-[#FF8A32] font-bold">{geoData.sunlit_absorption_db} dB</span>
                </div>
                <div className="p-2.5 rounded-xl bg-[#070B16] border border-[rgba(148,163,184,0.1)] flex justify-between">
                  <span className="text-[#94A3B8]">Highest Affected Freq:</span>
                  <span className="text-[#4DA3FF] font-bold">{geoData.max_d_rap_frequency_mhz} MHz</span>
                </div>
                <div className="p-2.5 rounded-xl bg-[#070B16] border border-[rgba(148,163,184,0.1)] flex justify-between">
                  <span className="text-[#94A3B8]">Auroral Low Latitude:</span>
                  <span className="text-emerald-400 font-bold">{geoData.auroral_oval_lat_min}° Mag</span>
                </div>
                <div className="p-2.5 rounded-xl bg-[#070B16] border border-[rgba(148,163,184,0.1)] flex justify-between">
                  <span className="text-[#94A3B8]">LEO Satellites Exposed:</span>
                  <span className="text-[#F8FAFC] font-bold">{geoData.satellites_exposed_count} Assets</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
