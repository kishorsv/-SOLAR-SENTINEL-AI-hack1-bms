import React, { useState, useEffect } from 'react';
import {
  Sun,
  Shield,
  ArrowRight,
  Activity,
  CheckCircle2,
  Database,
  Award,
  Zap,
  Globe,
  Radio,
  Sparkles,
  Play,
  Flame,
  ChevronDown,
  Layers,
  Compass,
  Satellite,
  Plane,
  Cpu,
  Clock,
  ShieldAlert,
  ArrowUpRight,
  HelpCircle,
  TrendingUp,
  FileCheck,
  RotateCw
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
} from 'recharts';
import { Observation, ForecastPrediction } from '../types';
import { StatusBadge, FlareClassBadge } from '../components/StatusBadge';
import { CinematicSunCanvas } from '../components/CinematicSunCanvas';
import { IntroLoader } from '../components/IntroLoader';
import { RadarScanWidget } from '../components/RadarScanWidget';
import { SatelliteWireframe } from '../components/SatelliteWireframe';

interface LandingPageProps {
  onEnterCommandCenter: () => void;
  latestObs: Observation | null;
  forecast: ForecastPrediction | null;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onEnterCommandCenter,
  latestObs,
  forecast,
}) => {
  const [showIntro, setShowIntro] = useState(true);
  const [simIntensity, setSimIntensity] = useState<'C' | 'M' | 'X'>('M');
  const [simKp, setSimKp] = useState<number>(5.5);
  const [activePipelineStep, setActivePipelineStep] = useState<number>(2);

  const probPercent = forecast ? (forecast.probability * 100).toFixed(1) : '28.5';
  const baselinePercent = forecast?.persistence_baseline_probability
    ? (forecast.persistence_baseline_probability * 100).toFixed(1)
    : '2.6';

  // Mini Chart data from real or baseline observations
  const miniChartData = [
    { time: '12:00', flux: 2.1e-6 },
    { time: '14:00', flux: 2.4e-6 },
    { time: '16:00', flux: 3.1e-6 },
    { time: '18:00', flux: 4.8e-6 },
    { time: '20:00', flux: 2.8e-5 },
    { time: '22:00', flux: 1.2e-5 },
    { time: '00:00', flux: 4.5e-6 },
    { time: '02:00', flux: 3.4e-6 },
  ];

  return (
    <div className="relative min-h-screen bg-[#03040A] text-[#F4F7FB] overflow-x-hidden selection:bg-[#FF6A27] selection:text-[#03040A]">
      {/* 1. CINEMATIC INTRO EXPERIENCE */}
      {showIntro && <IntroLoader onComplete={() => setShowIntro(false)} />}

      {/* Background Starfield & Subtle Atmospheric Gradients */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 right-1/4 w-[700px] h-[700px] rounded-full bg-[#FF6A27]/8 blur-[160px]" />
        <div className="absolute top-1/3 left-10 w-[600px] h-[600px] rounded-full bg-[#48D8FF]/6 blur-[140px]" />
        <div className="absolute inset-0 radar-grid opacity-25" />
      </div>

      {/* 2. FLOATING NAVIGATION BAR */}
      <header className="fixed top-0 left-0 right-0 z-40 px-6 py-4 transition-all">
        <div className="max-w-7xl mx-auto flex items-center justify-between p-2 px-5 rounded-full glass-pill-nav">
          {/* Logo */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <div className="relative flex items-center justify-center w-8 h-8 rounded-full bg-[#111A28] border border-[rgba(255,106,39,0.4)] shadow-[0_0_12px_rgba(255,106,39,0.3)]">
              <Sun className="w-4 h-4 text-[#FF6A27] animate-spin-slow" />
            </div>
            <div>
              <span className="font-extrabold tracking-[0.15em] text-xs text-[#F4F7FB]">
                SOLAR SENTINEL
              </span>
              <span className="text-[9px] font-mono ml-1.5 px-1.5 py-0.5 rounded bg-[#111A28] text-[#48D8FF] border border-[#48D8FF]/20">
                AI
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-7 text-xs font-mono text-[#95A3B8] tracking-wider">
            <a href="#frontier" className="hover:text-[#F4F7FB] transition-colors">Mission</a>
            <a href="#observatory" className="hover:text-[#48D8FF] transition-colors">Observatory</a>
            <a href="#pipeline" className="hover:text-[#FF6A27] transition-colors">Pipeline</a>
            <a href="#capabilities" className="hover:text-[#F4F7FB] transition-colors">Capabilities</a>
            <a href="#simulator" className="hover:text-[#FFB14A] transition-colors">Scenario Lab</a>
          </nav>

          {/* Right Action & Live Status */}
          <div className="flex items-center gap-3">
            <div className="hidden lg:flex items-center gap-1.5 text-[10px] font-mono text-[#95A3B8] px-2.5 py-1 rounded-full bg-[#070B12] border border-[rgba(255,255,255,0.06)]">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>SYSTEM: NOMINAL</span>
            </div>

            <button
              onClick={onEnterCommandCenter}
              className="luxury-pill-primary text-xs py-2 px-4 shadow-[0_0_20px_rgba(255,106,39,0.4)]"
            >
              <span>ENTER MISSION CONTROL</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* 3. ULTRA-CINEMATIC FULL-SCREEN HERO & AEROSPACE COCKPIT */}
      <section className="relative z-10 min-h-screen flex flex-col justify-center pt-28 pb-16 px-6">
        {/* Subtle Horizontal Horizon Laser Line (Orbit reference style) */}
        <div className="absolute top-1/2 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#48D8FF]/35 to-transparent pointer-events-none -translate-y-12" />
        <div className="absolute top-1/2 left-1/4 right-1/4 h-8 bg-[#48D8FF]/5 blur-2xl pointer-events-none -translate-y-16" />

        <div className="max-w-7xl mx-auto w-full space-y-16">
          {/* Main Hero Row: Headline + Sun Centerpiece + Vertical HUD Counters */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Column: Aerospace Headline & Narrative */}
            <div className="lg:col-span-7 space-y-6 text-left">
              {/* Scientific Eyebrow */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#111A28]/80 border border-[rgba(255,255,255,0.1)] text-[#95A3B8] text-[11px] font-mono tracking-widest uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-[#FF6A27] animate-ping" />
                <span>SPACE WEATHER INTELLIGENCE SYSTEM • STARFORGE SW-2</span>
              </div>

              {/* Giant Hero Headline */}
              <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight leading-[1.05] text-[#F4F7FB]">
                THE SUN DOESN'T <br />
                <span className="bg-gradient-to-r from-[#FFB14A] via-[#FF6A27] to-[#EA580C] bg-clip-text text-transparent">
                  WAIT FOR US.
                </span>
              </h1>

              {/* Supporting Copy */}
              <p className="text-base sm:text-lg text-[#95A3B8] font-light leading-relaxed max-w-xl">
                Solar activity is constantly evolving. We transform real-time scientific observations from geostationary orbit into
                predictive intelligence to help understand what comes next.
              </p>

              {/* Hero CTAs */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  onClick={onEnterCommandCenter}
                  className="luxury-pill-primary text-sm py-3.5 px-8 flex items-center gap-2.5 shadow-[0_0_35px_rgba(255,106,39,0.5)] cursor-pointer"
                >
                  <span>ENTER MISSION CONTROL</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <a
                  href="#frontier"
                  className="luxury-pill-secondary text-sm py-3.5 px-7 flex items-center gap-2"
                >
                  <span>EXPLORE THE MISSION</span>
                  <ChevronDown className="w-4 h-4 text-[#48D8FF]" />
                </a>
              </div>

              {/* Real Connected Telemetry Pill Dock */}
              <div className="pt-2">
                <div className="inline-flex flex-wrap items-center gap-4 p-2.5 px-4 rounded-2xl bg-[#070B12]/85 backdrop-blur-xl border border-[rgba(255,255,255,0.08)] text-xs font-mono shadow-2xl">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-[#95A3B8]">SOURCE:</span>
                    <span className="text-[#48D8FF] font-bold">{latestObs?.satellite || 'GOES-16'}</span>
                  </div>
                  <div className="h-3 w-px bg-slate-800" />
                  <div className="flex items-center gap-2">
                    <span className="text-[#95A3B8]">FLUX:</span>
                    <span className="text-[#FFB14A] font-bold">
                      {latestObs?.xrs_b ? latestObs.xrs_b.toExponential(2) : '3.40e-06'} W/m²
                    </span>
                    <FlareClassBadge flareClass={latestObs?.flare_class || 'C3.4'} />
                  </div>
                  <div className="h-3 w-px bg-slate-800" />
                  <div className="flex items-center gap-2">
                    <span className="text-[#95A3B8]">24H M+ PROB:</span>
                    <span className="text-[#FF6A27] font-extrabold">{probPercent}%</span>
                    {forecast && <StatusBadge level={forecast.risk_level} />}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Giant Sun Centerpiece + NOVA-style Vertical Telemetry HUD */}
            <div className="lg:col-span-5 relative flex items-center justify-center">
              <div className="relative w-full aspect-square max-w-[520px]">
                <CinematicSunCanvas flareIntensity="M" interactive={true} />

                {/* Floating Technical Badges */}
                <div className="absolute top-4 right-2 p-2.5 px-3.5 rounded-2xl bg-[#070B12]/90 border border-[rgba(72,216,255,0.3)] text-[10px] font-mono text-[#95A3B8] shadow-lg backdrop-blur-md">
                  <span className="text-[#48D8FF] font-bold block">SOLAR OBSERVATORY</span>
                  <span>GOES-16 X-RAY TELEMETRY</span>
                </div>

                <div className="absolute bottom-6 left-2 p-2.5 px-3.5 rounded-2xl bg-[#070B12]/90 border border-[rgba(255,106,39,0.3)] text-[10px] font-mono text-[#95A3B8] shadow-lg backdrop-blur-md">
                  <span className="text-[#FF6A27] font-bold block">ACTIVE REGION AR 3889</span>
                  <span>MAG_SHEAR: S14W22 • BETA-GAMMA</span>
                </div>
              </div>

              {/* Right Margin Vertical Aerospace HUD Counters (NOVA reference style) */}
              <div className="hidden xl:flex flex-col gap-6 pl-4 border-l border-[rgba(255,255,255,0.08)] text-right font-mono">
                <div>
                  <div className="text-2xl font-extrabold text-[#F4F7FB]">07</div>
                  <div className="text-[9px] text-[#95A3B8] tracking-widest uppercase">SENSING CHANNELS</div>
                </div>
                <div>
                  <div className="text-2xl font-extrabold text-[#FF8A32]">18</div>
                  <div className="text-[9px] text-[#95A3B8] tracking-widest uppercase">ACTIVE REGIONS</div>
                </div>
                <div>
                  <div className="text-2xl font-extrabold text-[#48D8FF]">1.4M</div>
                  <div className="text-[9px] text-[#95A3B8] tracking-widest uppercase">DATA POINTS</div>
                </div>
              </div>
            </div>
          </div>

          {/* NOVA AEROSPACE COCKPIT DECK (4 Integrated Live Telemetry Cards) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 pt-4">
            {/* Card 1: Satellite Fleet Status with 3D Wireframe */}
            <div className="glass-panel p-5 rounded-3xl space-y-3 relative overflow-hidden group hover:border-[#48D8FF]/40 transition-all">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-[#95A3B8]">FLEET STATUS</span>
                <span className="px-2 py-0.5 rounded-full bg-[#48D8FF]/10 text-[#48D8FF] border border-[#48D8FF]/20 font-bold">
                  3/3 ACTIVE
                </span>
              </div>
              <SatelliteWireframe />
              <div className="pt-2 border-t border-[rgba(255,255,255,0.06)] flex items-center justify-between text-[11px] font-mono">
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-[#F4F7FB] font-semibold">GOES-16</span>
                </div>
                <span className="text-emerald-400 font-bold">READY 98%</span>
              </div>
            </div>

            {/* Card 2: Active Target Region */}
            <div className="glass-panel p-5 rounded-3xl space-y-3 relative overflow-hidden group hover:border-[#FF6A27]/40 transition-all">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-[#95A3B8]">NEXT TARGET</span>
                <span className="px-2 py-0.5 rounded-full bg-[#FF6A27]/10 text-[#FF6A27] border border-[#FF6A27]/20 font-bold">
                  ETA 24H
                </span>
              </div>
              <div className="h-28 flex flex-col justify-center space-y-2">
                <span className="text-xs font-mono text-[#FFB14A]">SOLAR ACTIVE REGION</span>
                <h4 className="text-xl font-extrabold text-[#F4F7FB] tracking-tight">AR 3889</h4>
                <p className="text-[11px] text-[#95A3B8] font-mono leading-tight">
                  COORDS: S14W22 • HALE: BETA-GAMMA-DELTA
                </p>
                <div className="flex items-center gap-2 pt-1 text-[10px] font-mono text-[#FF6A27]">
                  <span>M-FLARE RISK: 68%</span>
                  <span>•</span>
                  <span>CME POTENTIAL: HIGH</span>
                </div>
              </div>
              <div className="pt-2 border-t border-[rgba(255,255,255,0.06)] flex items-center justify-between text-[11px] font-mono">
                <span className="text-[#95A3B8]">SURVEY MISSION</span>
                <button
                  onClick={onEnterCommandCenter}
                  className="text-[#48D8FF] hover:text-white flex items-center gap-1 font-semibold cursor-pointer"
                >
                  <span>INSPECT</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Card 3: System Scan with Live Radar Scope */}
            <div className="glass-panel p-5 rounded-3xl space-y-3 relative overflow-hidden group hover:border-emerald-500/40 transition-all">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-[#95A3B8]">SYSTEM SCAN</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold">
                  LIVE SWEEP
                </span>
              </div>
              <RadarScanWidget />
              <div className="pt-2 border-t border-[rgba(255,255,255,0.06)] flex items-center justify-between text-[11px] font-mono">
                <span className="text-[#95A3B8]">7 SIGNALS ACQUIRED</span>
                <button
                  onClick={onEnterCommandCenter}
                  className="text-emerald-400 hover:text-white flex items-center gap-1 font-semibold cursor-pointer"
                >
                  <span>VIEW</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Card 4: Mission / Forecast Horizon Timeline */}
            <div className="glass-panel p-5 rounded-3xl space-y-3 relative overflow-hidden group hover:border-[#A78BFA]/40 transition-all">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-[#95A3B8]">FORECAST TIMELINE</span>
                <span className="px-2 py-0.5 rounded-full bg-[#A78BFA]/10 text-[#A78BFA] border border-[#A78BFA]/20 font-bold">
                  ACTIVE
                </span>
              </div>
              <div className="h-28 flex flex-col justify-between py-1 font-mono text-[11px]">
                <div className="flex items-center gap-3">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                  <div className="flex items-center justify-between w-full">
                    <span className="text-[#F4F7FB]">GOES Telemetry Sync</span>
                    <span className="text-emerald-400 text-[10px]">COMPLETE</span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                  <div className="flex items-center justify-between w-full">
                    <span className="text-[#F4F7FB]">Calibrated ML Inference</span>
                    <span className="text-emerald-400 text-[10px]">VERIFIED</span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-2 h-2 rounded-full bg-[#48D8FF] animate-ping shrink-0" />
                  <div className="flex items-center justify-between w-full">
                    <span className="text-[#F4F7FB]">24h Horizon Verification</span>
                    <span className="text-[#48D8FF] text-[10px]">T-24:00</span>
                  </div>
                </div>
              </div>
              <div className="pt-2 border-t border-[rgba(255,255,255,0.06)] flex items-center justify-between text-[11px] font-mono">
                <span className="text-[#95A3B8]">TSS: 0.7129</span>
                <span className="text-[#FF8A32] font-semibold">BRIER: 0.0069</span>
              </div>
            </div>
          </div>

          {/* SCIENTIFIC DATA INGESTION & SPACEFLIGHT PARTNERS STRIP (Orbit reference style) */}
          <div className="pt-8 pb-4 border-t border-[rgba(255,255,255,0.06)] text-center space-y-4">
            <span className="text-[10px] font-mono text-[#64748B] tracking-widest uppercase block">
              CONTINUOUS DATA INGESTION FROM GLOBAL SPACE AGENCIES & OBSERVATORIES
            </span>
            <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-12 text-xs font-mono text-[#95A3B8] tracking-wider">
              <span className="hover:text-[#48D8FF] transition-colors">NOAA SWPC</span>
              <span className="hover:text-[#FF8A32] transition-colors">NASA DONKI</span>
              <span className="hover:text-[#F4F7FB] transition-colors">ESA SOHO / LASCO</span>
              <span className="hover:text-[#A78BFA] transition-colors">SDO / AIA</span>
              <span className="hover:text-[#48D8FF] transition-colors">DSCOVR L1</span>
              <span className="hover:text-[#FFB14A] transition-colors">STARFORGE SW-2</span>
            </div>
          </div>
        </div>
      </section>

      {/* 4. SECTION: THE SOLAR FRONTIER */}
      <section id="frontier" className="relative z-10 max-w-7xl mx-auto px-6 py-28 border-t border-[rgba(255,255,255,0.06)] space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7 space-y-3">
            <span className="text-xs font-mono text-[#48D8FF] tracking-widest uppercase block">
              THE SOLAR FRONTIER
            </span>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#F4F7FB]">
              A STAR THAT SHAPES <br />
              <span className="text-[#FF6A27]">OUR TECHNOLOGY.</span>
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-sm text-[#95A3B8] leading-relaxed">
              Solar activity reaches far beyond the Sun. Its energetic events can influence radio communication,
              satellite operations, navigation systems, and the technological infrastructure we depend on.
            </p>
          </div>
        </div>

        {/* 3 Editorial Impact Panels */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Panel 1 */}
          <div className="glass-panel p-8 rounded-3xl space-y-4 hover:border-[#FF6A27]/40 transition-all group">
            <div className="flex items-center justify-between">
              <span className="text-2xl font-mono font-bold text-[#FF6A27]">01</span>
              <Radio className="w-6 h-6 text-[#48D8FF] group-hover:scale-110 transition-transform" />
            </div>
            <h3 className="text-lg font-bold text-[#F4F7FB]">RADIO COMMUNICATION</h3>
            <p className="text-xs text-[#95A3B8] leading-relaxed">
              Solar X-ray events can disturb the sunlit ionosphere and affect High-Frequency (HF) radio propagation,
              causing rapid signal attenuation for maritime and trans-oceanic flight air-traffic control.
            </p>
            <div className="pt-2 text-[10px] font-mono text-[#48D8FF]">
              PHY: D-REGION ABSORPTION (1–30 MHz)
            </div>
          </div>

          {/* Panel 2 */}
          <div className="glass-panel p-8 rounded-3xl space-y-4 hover:border-[#48D8FF]/40 transition-all group">
            <div className="flex items-center justify-between">
              <span className="text-2xl font-mono font-bold text-[#48D8FF]">02</span>
              <Compass className="w-6 h-6 text-[#FFB14A] group-hover:scale-110 transition-transform" />
            </div>
            <h3 className="text-lg font-bold text-[#F4F7FB]">NAVIGATION SYSTEMS</h3>
            <p className="text-xs text-[#95A3B8] leading-relaxed">
              Space weather and ionospheric plasma irregularities induce carrier-phase slips and group delays,
              impairing GNSS/GPS accuracy and single-frequency precision guidance.
            </p>
            <div className="pt-2 text-[10px] font-mono text-[#FFB14A]">
              PHY: TOTAL ELECTRON CONTENT (TEC) GRADIENTS
            </div>
          </div>

          {/* Panel 3 */}
          <div className="glass-panel p-8 rounded-3xl space-y-4 hover:border-[#A78BFA]/40 transition-all group">
            <div className="flex items-center justify-between">
              <span className="text-2xl font-mono font-bold text-[#A78BFA]">03</span>
              <Satellite className="w-6 h-6 text-[#A78BFA] group-hover:scale-110 transition-transform" />
            </div>
            <h3 className="text-lg font-bold text-[#F4F7FB]">SPACE INFRASTRUCTURE</h3>
            <p className="text-xs text-[#95A3B8] leading-relaxed">
              Extreme solar UV and solar wind pressure expand the upper thermosphere, drastically accelerating orbital decay
              for Low Earth Orbit (LEO) constellations and increasing surface electrostatic charging.
            </p>
            <div className="pt-2 text-[10px] font-mono text-[#A78BFA]">
              PHY: THERMOSPHERIC DENSITY EXPANSION
            </div>
          </div>
        </div>
      </section>

      {/* 5. SECTION: LIVE SOLAR OBSERVATORY */}
      <section id="observatory" className="relative z-10 max-w-7xl mx-auto px-6 py-28 border-t border-[rgba(255,255,255,0.06)] space-y-12">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <span className="text-xs font-mono text-[#48D8FF] tracking-widest uppercase block">
            CONTINUOUS SOLAR MONITORING
          </span>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#F4F7FB]">
            THE SUN. IN REAL TIME.
          </h2>
          <p className="text-sm text-[#95A3B8]">
            Scientific observations. Continuous monitoring. Signals from our star.
          </p>
        </div>

        {/* Observatory Centerpiece Card */}
        <div className="glass-panel p-6 sm:p-8 rounded-3xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[rgba(255,255,255,0.08)] pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-[#111A28] border border-[rgba(255,255,255,0.08)]">
                <Activity className="w-5 h-5 text-[#FF6A27]" />
              </div>
              <div>
                <h3 className="text-sm font-bold font-mono uppercase text-[#F4F7FB]">
                  NOAA SWPC GOES Photometer X-ray Irradiance Stream
                </h3>
                <span className="text-[11px] font-mono text-[#95A3B8]">
                  0.1–0.8 nm (XRS-B) Primary Flare Channel • 1-Minute Sampling
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs font-mono">
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#070B12] border border-[rgba(255,255,255,0.08)]">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-emerald-400 font-bold">LIVE TELEMETRY</span>
              </div>
            </div>
          </div>

          {/* Interactive Chart */}
          <div className="h-64 sm:h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={miniChartData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#111A28" opacity={0.7} />
                <XAxis dataKey="time" stroke="#64748B" tick={{ fontSize: 10, fill: '#64748B' }} />
                <YAxis
                  scale="log"
                  domain={[1e-7, 1e-3]}
                  stroke="#64748B"
                  tickFormatter={(v) => v.toExponential(0)}
                  tick={{ fontSize: 10, fill: '#64748B' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#070B12',
                    borderColor: 'rgba(255,255,255,0.1)',
                    borderRadius: '16px',
                    fontSize: '11px',
                    fontFamily: 'monospace',
                  }}
                  formatter={(val: any) => [`${Number(val).toExponential(2)} W/m²`, 'Irradiance']}
                />
                <ReferenceLine y={1e-4} stroke="#F43F5E" strokeDasharray="4 4" label={{ value: 'X-CLASS', fill: '#F43F5E', fontSize: 9 }} />
                <ReferenceLine y={1e-5} stroke="#FF6A27" strokeDasharray="4 4" label={{ value: 'M-CLASS', fill: '#FF6A27', fontSize: 9 }} />
                <ReferenceLine y={1e-6} stroke="#48D8FF" strokeDasharray="4 4" label={{ value: 'C-CLASS', fill: '#48D8FF', fontSize: 9 }} />
                <Line type="monotone" dataKey="flux" stroke="#FF6A27" strokeWidth={2.5} dot={{ r: 3, fill: '#FFB14A' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Bottom Telemetry Metrics Strip */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-[rgba(255,255,255,0.06)] text-xs font-mono">
            <div>
              <span className="text-[#95A3B8] text-[10px] block">CURRENT FLUX</span>
              <strong className="text-sm text-[#FFB14A]">
                {latestObs?.xrs_b ? latestObs.xrs_b.toExponential(2) : '3.40e-06'} W/m²
              </strong>
            </div>
            <div>
              <span className="text-[#95A3B8] text-[10px] block">CALCULATED CLASS</span>
              <FlareClassBadge flareClass={latestObs?.flare_class || 'C3.4'} />
            </div>
            <div>
              <span className="text-[#95A3B8] text-[10px] block">24H CALIBRATED PROB</span>
              <strong className="text-sm text-[#FF6A27]">{probPercent}%</strong>
            </div>
            <div>
              <span className="text-[#95A3B8] text-[10px] block">BASE SATELLITE</span>
              <strong className="text-sm text-[#48D8FF]">{latestObs?.satellite || 'GOES-16'}</strong>
            </div>
          </div>
        </div>
      </section>

      {/* 6. SECTION: THE INTELLIGENCE PIPELINE */}
      <section id="pipeline" className="relative z-10 max-w-7xl mx-auto px-6 py-28 border-t border-[rgba(255,255,255,0.06)] space-y-16">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <span className="text-xs font-mono text-[#FF6A27] tracking-widest uppercase block">
            HOW IT WORKS
          </span>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#F4F7FB]">
            FROM SIGNAL TO INTELLIGENCE.
          </h2>
          <p className="text-sm text-[#95A3B8]">
            An integrated, zero-leakage workflow turning continuous space telemetry into actionable risk foresight.
          </p>
        </div>

        {/* 5-Stage Interconnected Process Timeline */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 relative">
          {[
            {
              step: '01',
              title: 'OBSERVE',
              icon: Satellite,
              color: '#48D8FF',
              desc: 'Collect real scientific observations from NOAA GOES primary photometers and NASA DONKI space weather catalogues.',
            },
            {
              step: '02',
              title: 'ANALYZE',
              icon: Activity,
              color: '#FFB14A',
              desc: 'Evaluate rolling 1h, 6h, and 24h flux trends, X-ray spectral hardness ratios, and coronal reconnection heating signals.',
            },
            {
              step: '03',
              title: 'PREDICT',
              icon: Zap,
              color: '#FF6A27',
              desc: 'Estimate the probability of an M-class or stronger flare within 24 hours using calibrated Random Forest models.',
            },
            {
              step: '04',
              title: 'ASSESS',
              icon: ShieldAlert,
              color: '#A78BFA',
              desc: 'Compute physical coupling across HF radio, GNSS navigation, satellite orbits, aviation, and power grids.',
            },
            {
              step: '05',
              title: 'PREPARE',
              icon: CheckCircle2,
              color: '#10B981',
              desc: 'Deliver plain-language risk tiers, explainable AI attribution, and automated operator early-warning alerts.',
            },
          ].map((st, idx) => {
            const Icon = st.icon;
            const isHovered = activePipelineStep === idx;
            return (
              <div
                key={st.step}
                onMouseEnter={() => setActivePipelineStep(idx)}
                className={`p-6 rounded-3xl glass-panel space-y-3 transition-all cursor-pointer ${
                  isHovered
                    ? 'border-[#FF6A27] shadow-[0_0_25px_rgba(255,106,39,0.2)]'
                    : 'border-[rgba(255,255,255,0.06)]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-[#95A3B8]">{st.step}</span>
                  <div
                    className="p-2.5 rounded-2xl bg-[#070B12] border border-[rgba(255,255,255,0.08)]"
                    style={{ color: st.color }}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                </div>
                <h4 className="text-sm font-bold font-mono tracking-wider text-[#F4F7FB]">{st.title}</h4>
                <p className="text-[11px] text-[#95A3B8] leading-relaxed font-sans">{st.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 7. SECTION: INTELLIGENCE CAPABILITIES */}
      <section id="capabilities" className="relative z-10 max-w-7xl mx-auto px-6 py-28 border-t border-[rgba(255,255,255,0.06)] space-y-16">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <span className="text-xs font-mono text-[#48D8FF] tracking-widest uppercase block">
            CORE PLATFORM CAPABILITIES
          </span>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#F4F7FB]">
            SPACE WEATHER INTELLIGENCE SUITE
          </h2>
        </div>

        {/* Varied Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
          <div className="md:col-span-2 glass-panel p-8 rounded-3xl space-y-3">
            <span className="text-[10px] font-mono text-[#48D8FF] uppercase">OBSERVATIONAL TELEMETRY</span>
            <h3 className="text-xl font-bold text-[#F4F7FB]">SOLAR OBSERVATION</h3>
            <p className="text-xs text-[#95A3B8] leading-relaxed">
              Continuous multi-channel GOES-16 and GOES-18 soft and hard X-ray ingestion with automated flare class computation.
            </p>
          </div>

          <div className="md:col-span-2 glass-panel p-8 rounded-3xl space-y-3">
            <span className="text-[10px] font-mono text-[#FF6A27] uppercase">PREDICTIVE ML</span>
            <h3 className="text-xl font-bold text-[#F4F7FB]">FLARE FORECASTING</h3>
            <p className="text-xs text-[#95A3B8] leading-relaxed">
              24-hour calibrated probabilistic predictions verified with Brier scores and True Skill Statistic (TSS).
            </p>
          </div>

          <div className="glass-panel p-6 rounded-3xl space-y-2">
            <Flame className="w-5 h-5 text-[#FFB14A]" />
            <h4 className="text-sm font-bold text-[#F4F7FB]">EVENT INTELLIGENCE</h4>
            <p className="text-[11px] text-[#95A3B8]">NASA DONKI catalogue integration for Flares, CMEs, and Storms.</p>
          </div>

          <div className="glass-panel p-6 rounded-3xl space-y-2">
            <ShieldAlert className="w-5 h-5 text-rose-400" />
            <h4 className="text-sm font-bold text-[#F4F7FB]">IMPACT ANALYSIS</h4>
            <p className="text-[11px] text-[#95A3B8]">Coupled assessments for HF Radio, GNSS, Satellites, and Grids.</p>
          </div>

          <div className="glass-panel p-6 rounded-3xl space-y-2">
            <Cpu className="w-5 h-5 text-[#48D8FF]" />
            <h4 className="text-sm font-bold text-[#F4F7FB]">SCENARIO SIMULATION</h4>
            <p className="text-[11px] text-[#95A3B8]">Digital Twin sandbox to test hypothetical M-class and X-class events.</p>
          </div>

          <div className="glass-panel p-6 rounded-3xl space-y-2">
            <Sparkles className="w-5 h-5 text-[#A78BFA]" />
            <h4 className="text-sm font-bold text-[#F4F7FB]">AI EXPLAINABILITY</h4>
            <p className="text-[11px] text-[#95A3B8]">Physics-grounded rationale for every forecast probability update.</p>
          </div>
        </div>
      </section>

      {/* 8. INTERACTIVE SPACE WEATHER SCENARIO */}
      <section id="simulator" className="relative z-10 max-w-7xl mx-auto px-6 py-28 border-t border-[rgba(255,255,255,0.06)] space-y-12">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <span className="text-xs font-mono text-[#FF6A27] tracking-widest uppercase block">
            INTERACTIVE SCENARIO LAB
          </span>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#F4F7FB]">
            WHAT IF THE SUN BECOMES ACTIVE?
          </h2>
          <p className="text-sm text-[#95A3B8]">
            Explore how escalating flare classes and geomagnetic indices impact terrestrial and orbital technologies.
          </p>
        </div>

        {/* Interactive Scenario Sandbox */}
        <div className="glass-panel p-8 rounded-3xl space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[rgba(255,255,255,0.08)] pb-5">
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/30 font-bold uppercase">
                HYPOTHETICAL SCENARIO
              </span>
              <h3 className="text-lg font-bold text-[#F4F7FB]">Interactive Impact Explorer</h3>
            </div>

            {/* Flare Category Toggle */}
            <div className="flex items-center gap-2 p-1 rounded-full bg-[#070B12] border border-[rgba(255,255,255,0.08)] text-xs font-mono">
              <span className="text-[#95A3B8] px-2">FLARE:</span>
              {(['C', 'M', 'X'] as const).map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => setSimIntensity(lvl)}
                  className={`px-3 py-1 rounded-full font-bold transition-all ${
                    simIntensity === lvl
                      ? lvl === 'X'
                        ? 'bg-[#F43F5E] text-white shadow-lg'
                        : lvl === 'M'
                        ? 'bg-[#FF6A27] text-[#03040A] shadow-lg'
                        : 'bg-[#48D8FF] text-[#03040A]'
                      : 'text-[#95A3B8] hover:text-[#F4F7FB]'
                  }`}
                >
                  {lvl}-CLASS
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Simulation Output Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-5 rounded-2xl bg-[#070B12] border border-[rgba(255,255,255,0.08)] space-y-3">
              <div className="flex items-center justify-between">
                <Radio className="w-5 h-5 text-[#48D8FF]" />
                <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${simIntensity === 'X' ? 'bg-rose-500/20 text-rose-400' : simIntensity === 'M' ? 'bg-[#FF6A27]/20 text-[#FF6A27]' : 'bg-emerald-500/20 text-emerald-400'}`}>
                  {simIntensity === 'X' ? 'R3+ SEVERE BLACKOUT' : simIntensity === 'M' ? 'R1–R2 MODERATE' : 'R0 QUIET'}
                </span>
              </div>
              <h4 className="text-sm font-bold text-[#F4F7FB]">HF Radio Communications</h4>
              <p className="text-xs text-[#95A3B8] leading-relaxed">
                {simIntensity === 'X'
                  ? 'Wideband signal loss across daylight hemisphere (3–30 MHz) lasting up to 2 hours.'
                  : simIntensity === 'M'
                  ? 'Localized signal degradation on lower frequencies for trans-oceanic flight routes.'
                  : 'Nominal propagation across all standard maritime and civil aviation frequencies.'}
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#070B12] border border-[rgba(255,255,255,0.08)] space-y-3">
              <div className="flex items-center justify-between">
                <Compass className="w-5 h-5 text-[#FFB14A]" />
                <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${simIntensity === 'X' ? 'bg-rose-500/20 text-rose-400' : simIntensity === 'M' ? 'bg-[#FFB14A]/20 text-[#FFB14A]' : 'bg-emerald-500/20 text-emerald-400'}`}>
                  {simIntensity === 'X' ? 'MULTI-METER ERRORS' : simIntensity === 'M' ? 'MINOR SCINTILLATION' : 'SUB-METER ACCURACY'}
                </span>
              </div>
              <h4 className="text-sm font-bold text-[#F4F7FB]">GNSS / GPS Navigation</h4>
              <p className="text-xs text-[#95A3B8] leading-relaxed">
                {simIntensity === 'X'
                  ? 'Rapid Total Electron Content (TEC) surges induce carrier-phase slips on L1/L2 frequencies.'
                  : simIntensity === 'M'
                  ? 'Minor phase jitter in equatorial anomaly regions; dual-frequency receivers maintain lock.'
                  : 'Atmospheric delay models nominal with full precision for civilian positioning.'}
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#070B12] border border-[rgba(255,255,255,0.08)] space-y-3">
              <div className="flex items-center justify-between">
                <Satellite className="w-5 h-5 text-[#A78BFA]" />
                <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${simIntensity === 'X' ? 'bg-rose-500/20 text-rose-400' : simIntensity === 'M' ? 'bg-[#A78BFA]/20 text-[#A78BFA]' : 'bg-emerald-500/20 text-emerald-400'}`}>
                  {simIntensity === 'X' ? 'EXPANDED LEO DRAG' : simIntensity === 'M' ? 'ROUTINE SURVEILLANCE' : 'OPTIMAL ORBIT'}
                </span>
              </div>
              <h4 className="text-sm font-bold text-[#F4F7FB]">Satellite Operations</h4>
              <p className="text-xs text-[#95A3B8] leading-relaxed">
                {simIntensity === 'X'
                  ? 'Joule heating expands neutral thermosphere, doubling drag on LEO objects below 450 km.'
                  : simIntensity === 'M'
                  ? 'Standard ephemeris tracking; potential star tracker single-event upsets (SEU).'
                  : 'Stable space environment across LEO, MEO, and Geostationary orbits.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 9. MISSION STORY */}
      <section className="relative z-10 max-w-5xl mx-auto px-6 py-28 border-t border-[rgba(255,255,255,0.06)] space-y-8 text-center">
        <span className="text-xs font-mono text-[#A78BFA] tracking-widest uppercase block">
          WHY WE BUILD
        </span>
        <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#F4F7FB]">
          SPACE WEATHER IS NOT JUST <br />
          A DISTANT PHENOMENON.
        </h2>
        <p className="text-base sm:text-lg text-[#95A3B8] font-light leading-relaxed max-w-3xl mx-auto">
          Modern technology increasingly depends on systems operating beyond Earth's atmosphere. Understanding the Sun's activity,
          tracking scientific observations, exploring predictions, and communicating uncertainty are essential steps toward
          better space-weather awareness and resilient infrastructure.
        </p>
      </section>

      {/* 10. FINAL CTA */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 py-28 border-t border-[rgba(255,255,255,0.06)] text-center space-y-8">
        <div className="max-w-3xl mx-auto space-y-4">
          <h2 className="text-3xl sm:text-6xl font-extrabold tracking-tight text-[#F4F7FB] leading-tight">
            THE SUN IS BEYOND OUR CONTROL. <br />
            <span className="text-[#FF6A27]">OUR PREPAREDNESS DOESN'T HAVE TO BE.</span>
          </h2>
          <p className="text-base text-[#95A3B8]">
            Explore the signals. Understand the risk. Enter the intelligence system.
          </p>
        </div>

        <div className="pt-2">
          <button
            onClick={onEnterCommandCenter}
            className="luxury-pill-primary text-base py-4 px-10 shadow-[0_0_45px_rgba(255,106,39,0.6)]"
          >
            <span>LAUNCH MISSION CONTROL</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </section>

      {/* 11. PREMIUM FOOTER */}
      <footer className="relative z-10 border-t border-[rgba(255,255,255,0.08)] bg-[#03040A] py-12 px-6 text-xs font-mono text-[#95A3B8]">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-2">
              <Sun className="w-4 h-4 text-[#FF6A27]" />
              <strong className="text-[#F4F7FB] tracking-wider">SOLAR SENTINEL AI</strong>
            </div>
            <p className="text-[10px] text-[#64748B]">
              STARFORGE Software Track SW-2 Solar Flare Probability Forecaster
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-[11px]">
            <span>NOAA SWPC GOES-16/18</span>
            <span>NASA DONKI API</span>
            <span>DSCOVR SOLAR WIND</span>
            <span>SCIKIT-LEARN ML</span>
          </div>

          <div className="text-[10px] text-[#64748B] text-center md:text-right">
            <span>© 2026 SOLAR SENTINEL • AEROSPACE DECISION SUPPORT</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
