import React, { useState, useEffect } from 'react';
import {
  Cpu,
  Layers,
  AlertTriangle,
  Play,
  Sliders,
  Radio,
  Compass,
  Satellite,
  Plane,
  Zap,
  Info,
  CheckCircle2,
  HelpCircle,
  ShieldAlert,
  ArrowRight,
  RefreshCw
} from 'lucide-react';
import { DigitalTwinScenario, SectorImpactRisk } from '../types';
import {
  fetchDigitalTwinScenarios,
  runCustomImpactSimulation,
} from '../services/api';

export const SpaceImpactDigitalTwin: React.FC = () => {
  const [scenarios, setScenarios] = useState<DigitalTwinScenario[]>([]);
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>('sim_m_class_flare');
  const [activeScenario, setActiveScenario] = useState<DigitalTwinScenario | null>(null);

  // Custom Simulator Controls
  const [customFlare, setCustomFlare] = useState<string>('M5.0');
  const [customKp, setCustomKp] = useState<number>(5.5);
  const [customSpeed, setCustomSpeed] = useState<number>(620);
  const [customBz, setCustomBz] = useState<number>(-8.5);
  const [simulating, setSimulating] = useState<boolean>(false);

  useEffect(() => {
    loadScenarios();
  }, []);

  const loadScenarios = async () => {
    try {
      const data = await fetchDigitalTwinScenarios();
      setScenarios(data);
      if (data.length > 0) {
        setActiveScenario(data[0]);
        setSelectedScenarioId(data[0].scenario_id);
      }
    } catch (err) {
      console.error('Failed loading scenarios', err);
    }
  };

  const handleSelectScenario = (id: string) => {
    setSelectedScenarioId(id);
    const found = scenarios.find((s) => s.scenario_id === id);
    if (found) {
      setActiveScenario(found);
    }
  };

  const handleRunCustomSimulation = async () => {
    setSimulating(true);
    try {
      const result = await runCustomImpactSimulation({
        flare_class: customFlare,
        kp_index: customKp,
        solar_wind_speed: customSpeed,
        imf_bz: customBz,
      });
      setActiveScenario(result);
      setSelectedScenarioId('custom');
    } catch (err) {
      console.error('Custom simulation error', err);
    } finally {
      setSimulating(false);
    }
  };

  const getSectorIcon = (id: string) => {
    switch (id) {
      case 'hf_comms':
        return Radio;
      case 'gnss_navigation':
        return Compass;
      case 'satellite_ops':
        return Satellite;
      case 'aviation':
        return Plane;
      case 'power_grid':
        return Zap;
      default:
        return Layers;
    }
  };

  const getRiskBadge = (level: string) => {
    switch (level) {
      case 'SEVERE':
        return 'bg-rose-500/20 text-rose-400 border-rose-500/40';
      case 'HIGH':
        return 'bg-[#FF8A32]/20 text-[#FF8A32] border-[#FF8A32]/40';
      case 'ELEVATED':
        return 'bg-amber-500/20 text-amber-400 border-amber-500/40';
      case 'WATCH':
        return 'bg-[#4DA3FF]/20 text-[#4DA3FF] border-[#4DA3FF]/40';
      default:
        return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40';
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto text-[#F8FAFC] font-sans">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[rgba(148,163,184,0.14)] pb-5">
        <div>
          <div className="flex items-center gap-3">
            <Cpu className="w-6 h-6 text-[#FF8A32]" />
            <h1 className="text-2xl font-bold tracking-tight text-[#F8FAFC]">
              Space Impact Digital Twin
            </h1>
            <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-[#FF8A32]/15 text-[#FF8A32] border border-[#FF8A32]/30 font-semibold tracking-wide">
              SIMULATION LAB
            </span>
          </div>
          <p className="text-xs text-[#94A3B8] font-mono mt-1">
            Physics-driven scenario exploration across electromagnetic, magnetospheric, and ground-induced infrastructure impacts
          </p>
        </div>

        {/* Clear Simulation Notice */}
        <div className="p-3 rounded-2xl bg-[#0B1224] border border-amber-500/30 text-amber-300 text-xs font-mono flex items-center gap-2.5 max-w-md">
          <Info className="w-4 h-4 shrink-0 text-amber-400" />
          <span className="text-[11px] leading-snug">
            <strong>NOTICE:</strong> All outputs here are <strong>HYPOTHETICAL SIMULATIONS</strong> for impact preparedness, explicitly separated from live observations and calibrated forecasts.
          </span>
        </div>
      </div>

      {/* Scenario Presets Selector */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        {scenarios.map((sc) => {
          const isSelected = selectedScenarioId === sc.scenario_id;
          return (
            <button
              key={sc.scenario_id}
              onClick={() => handleSelectScenario(sc.scenario_id)}
              className={`p-4 rounded-2xl text-left transition-all border ${
                isSelected
                  ? 'bg-[#111B30] border-[#FF8A32] shadow-[0_0_20px_rgba(255,138,50,0.15)] ring-1 ring-[#FF8A32]/50'
                  : 'bg-[#0B1224]/80 border-[rgba(148,163,184,0.12)] hover:border-[rgba(148,163,184,0.3)] text-[#94A3B8]'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#070B16] text-[#4DA3FF] border border-[#4DA3FF]/20">
                  {sc.category}
                </span>
                <span className="text-[10px] font-mono text-[#FF8A32] font-bold">
                  {sc.assumed_flare_class}
                </span>
              </div>
              <h4 className="text-xs font-bold text-[#F8FAFC] line-clamp-1">{sc.title}</h4>
              <p className="text-[10px] text-[#94A3B8] mt-1 line-clamp-2">{sc.description}</p>
            </button>
          );
        })}

        {/* Custom Tab */}
        <button
          onClick={() => setSelectedScenarioId('custom')}
          className={`p-4 rounded-2xl text-left transition-all border ${
            selectedScenarioId === 'custom'
              ? 'bg-[#111B30] border-[#4DA3FF] shadow-[0_0_20px_rgba(77,163,255,0.15)] ring-1 ring-[#4DA3FF]/50'
              : 'bg-[#0B1224]/80 border-[rgba(148,163,184,0.12)] hover:border-[rgba(148,163,184,0.3)] text-[#94A3B8]'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#070B16] text-[#A78BFA] border border-[#A78BFA]/20">
              CUSTOM
            </span>
            <Sliders className="w-3.5 h-3.5 text-[#4DA3FF]" />
          </div>
          <h4 className="text-xs font-bold text-[#F8FAFC]">Custom Parameter Simulator</h4>
          <p className="text-[10px] text-[#94A3B8] mt-1">Adjust flare class, Kp index, and solar wind speed</p>
        </button>
      </div>

      {/* Custom Parameter Control Panel (when Custom is selected) */}
      {selectedScenarioId === 'custom' && (
        <div className="glass-panel p-6 rounded-3xl border border-[#4DA3FF]/30 space-y-5 bg-[#0B1224]/90">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-[#4DA3FF] flex items-center gap-2">
              <Sliders className="w-4 h-4" />
              <span>Interactive Scenario Parameters</span>
            </h3>
            <button
              onClick={handleRunCustomSimulation}
              disabled={simulating}
              className="luxury-pill-primary px-5 py-2 text-xs flex items-center gap-2 font-bold"
            >
              {simulating ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Computing Physics...</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Run Digital Twin Simulation</span>
                </>
              )}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-5 text-xs font-mono">
            {/* Flare Class */}
            <div className="p-4 rounded-2xl bg-[#070B16] border border-[rgba(148,163,184,0.14)] space-y-2">
              <div className="flex justify-between">
                <span className="text-[#94A3B8]">Solar Flare Class</span>
                <span className="text-[#FF8A32] font-bold">{customFlare}</span>
              </div>
              <select
                value={customFlare}
                onChange={(e) => setCustomFlare(e.target.value)}
                className="w-full p-2 rounded-xl bg-[#0B1224] border border-[rgba(148,163,184,0.2)] text-[#F8FAFC] font-mono text-xs focus:outline-none focus:border-[#FF8A32]"
              >
                <option value="C2.0">C2.0 (Quiescent background)</option>
                <option value="C8.5">C8.5 (Elevated sub-M activity)</option>
                <option value="M1.5">M1.5 (Minor flare threshold)</option>
                <option value="M5.0">M5.0 (Moderate impulsive eruption)</option>
                <option value="M9.2">M9.2 (Near-X category flare)</option>
                <option value="X1.0">X1.0 (Major flare threshold)</option>
                <option value="X5.0">X5.0 (Severe solar storm)</option>
                <option value="X10.0">X10.0 (Extreme super-flare)</option>
                <option value="X28.0">X28.0 (Carrington-class extreme)</option>
              </select>
            </div>

            {/* Kp Index */}
            <div className="p-4 rounded-2xl bg-[#070B16] border border-[rgba(148,163,184,0.14)] space-y-2">
              <div className="flex justify-between">
                <span className="text-[#94A3B8]">Planetary Kp Index</span>
                <span className="text-[#4DA3FF] font-bold">Kp = {customKp.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min="0"
                max="9"
                step="0.5"
                value={customKp}
                onChange={(e) => setCustomKp(parseFloat(e.target.value))}
                className="w-full accent-[#4DA3FF] bg-[#0B1224] rounded-lg cursor-pointer h-2"
              />
              <span className="text-[10px] text-[#94A3B8]/70 block">
                {customKp < 5 ? 'G0 Quiet/Unsettled' : customKp < 6 ? 'G1 Minor Storm' : customKp < 7 ? 'G2 Moderate' : customKp < 8 ? 'G3 Strong' : customKp < 9 ? 'G4 Severe' : 'G5 Extreme Storm'}
              </span>
            </div>

            {/* Solar Wind Speed */}
            <div className="p-4 rounded-2xl bg-[#070B16] border border-[rgba(148,163,184,0.14)] space-y-2">
              <div className="flex justify-between">
                <span className="text-[#94A3B8]">Solar Wind Speed</span>
                <span className="text-emerald-400 font-bold">{customSpeed} km/s</span>
              </div>
              <input
                type="range"
                min="300"
                max="1500"
                step="50"
                value={customSpeed}
                onChange={(e) => setCustomSpeed(parseInt(e.target.value))}
                className="w-full accent-emerald-400 bg-[#0B1224] rounded-lg cursor-pointer h-2"
              />
              <span className="text-[10px] text-[#94A3B8]/70 block">
                {customSpeed < 500 ? 'Slow nominal wind' : customSpeed < 750 ? 'Fast stream / CME flank' : 'Extreme ICME shock front'}
              </span>
            </div>

            {/* IMF Bz */}
            <div className="p-4 rounded-2xl bg-[#070B16] border border-[rgba(148,163,184,0.14)] space-y-2">
              <div className="flex justify-between">
                <span className="text-[#94A3B8]">IMF Bz Component</span>
                <span className={`font-bold ${customBz < 0 ? 'text-rose-400' : 'text-[#4DA3FF]'}`}>
                  {customBz.toFixed(1)} nT
                </span>
              </div>
              <input
                type="range"
                min="-25"
                max="10"
                step="1"
                value={customBz}
                onChange={(e) => setCustomBz(parseFloat(e.target.value))}
                className="w-full accent-rose-400 bg-[#0B1224] rounded-lg cursor-pointer h-2"
              />
              <span className="text-[10px] text-[#94A3B8]/70 block">
                {customBz < -10 ? 'Strong southward (rapid reconnection)' : customBz < 0 ? 'Moderate southward' : 'Northward (stable magnetopause)'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Active Scenario Overview Card */}
      {activeScenario && (
        <div className="glass-panel p-6 rounded-3xl border border-[rgba(148,163,184,0.16)] space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[rgba(148,163,184,0.1)] pb-4">
            <div>
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/30 font-bold uppercase">
                  SIMULATION
                </span>
                <h2 className="text-xl font-bold text-[#F8FAFC]">{activeScenario.title}</h2>
              </div>
              <p className="text-xs text-[#94A3B8] font-mono mt-1">
                {activeScenario.description}
              </p>
            </div>

            <div className="flex items-center gap-3 text-xs font-mono">
              <div className="p-2.5 rounded-xl bg-[#070B16] border border-[rgba(148,163,184,0.14)] text-center">
                <span className="text-[10px] text-[#94A3B8] block">FLARE</span>
                <strong className="text-[#FF8A32]">{activeScenario.assumed_flare_class}</strong>
              </div>
              <div className="p-2.5 rounded-xl bg-[#070B16] border border-[rgba(148,163,184,0.14)] text-center">
                <span className="text-[10px] text-[#94A3B8] block">KP INDEX</span>
                <strong className="text-[#4DA3FF]">Kp={activeScenario.assumed_kp.toFixed(1)}</strong>
              </div>
              <div className="p-2.5 rounded-xl bg-[#070B16] border border-[rgba(148,163,184,0.14)] text-center">
                <span className="text-[10px] text-[#94A3B8] block">WIND SPEED</span>
                <strong className="text-emerald-400">{activeScenario.assumed_solar_wind_speed.toFixed(0)} km/s</strong>
              </div>
            </div>
          </div>

          {/* Physics Mechanism & Separate Drivers */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-2xl bg-[#0B1224]/80 border border-[rgba(148,163,184,0.12)] space-y-2">
              <h4 className="font-bold text-[#FF8A32] font-mono uppercase tracking-wider flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5" />
                <span>Physical Mechanism</span>
              </h4>
              <p className="text-[#94A3B8] leading-relaxed text-[11px]">
                {activeScenario.physical_mechanism}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#0B1224]/80 border border-[rgba(148,163,184,0.12)] space-y-2">
              <h4 className="font-bold text-[#4DA3FF] font-mono uppercase tracking-wider flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Established Physics</span>
              </h4>
              <ul className="text-[11px] text-[#94A3B8] space-y-1 list-disc pl-3">
                {activeScenario.known_physics.map((kp, idx) => (
                  <li key={idx}>{kp}</li>
                ))}
              </ul>
            </div>

            <div className="p-4 rounded-2xl bg-[#0B1224]/80 border border-[rgba(148,163,184,0.12)] space-y-2">
              <h4 className="font-bold text-[#A78BFA] font-mono uppercase tracking-wider flex items-center gap-1.5">
                <HelpCircle className="w-3.5 h-3.5" />
                <span>Unknowns & Uncertainties</span>
              </h4>
              <ul className="text-[11px] text-[#94A3B8] space-y-1 list-disc pl-3">
                {activeScenario.unknowns_and_uncertainties.map((un, idx) => (
                  <li key={idx}>{un}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* 5-Sector Infrastructure Impact Matrix */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-[#F8FAFC] flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-[#FF8A32]" />
                <span>Simulated Impact Across Critical Infrastructure Sectors</span>
              </h3>
              <span className="text-[10px] font-mono text-[#94A3B8]">
                Evaluated against real physical coupling models
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {activeScenario.sector_impacts.map((sector) => {
                const Icon = getSectorIcon(sector.sector_id);
                return (
                  <div
                    key={sector.sector_id}
                    className="p-5 rounded-2xl bg-[#070B16] border border-[rgba(148,163,184,0.14)] space-y-3 hover:border-[rgba(148,163,184,0.3)] transition-all flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="p-2 rounded-xl bg-[#0B1224] border border-[rgba(148,163,184,0.12)]">
                          <Icon className="w-4 h-4 text-[#4DA3FF]" />
                        </div>
                        <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${getRiskBadge(sector.risk_level)}`}>
                          {sector.risk_level} ({sector.score}/100)
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-[#F8FAFC]">{sector.name}</h4>
                      <p className="text-[11px] text-[#94A3B8] leading-relaxed">
                        {sector.severity_assumptions}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[rgba(148,163,184,0.1)] space-y-1.5 text-[10px] font-mono">
                      <div className="text-[#FF8A32] flex items-center justify-between">
                        <span>Physical Driver:</span>
                        <span className="text-[#F8FAFC] text-right truncate max-w-[160px]">{sector.physical_driver}</span>
                      </div>
                      <div className="text-[#94A3B8] flex items-center justify-between">
                        <span>Uncertainty:</span>
                        <span className="text-[#4DA3FF]">{sector.uncertainty_level}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Operational Mitigations */}
          <div className="p-4 rounded-2xl bg-[#0B1224] border border-[rgba(148,163,184,0.16)] space-y-2">
            <h4 className="text-xs font-bold text-emerald-400 font-mono uppercase tracking-wider flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              <span>Recommended Operational Mitigations</span>
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-[#94A3B8]">
              {activeScenario.recommended_mitigations.map((rec, idx) => (
                <div key={idx} className="flex items-start gap-2 p-2 rounded-lg bg-[#070B16] border border-[rgba(148,163,184,0.08)]">
                  <ArrowRight className="w-3.5 h-3.5 text-[#FF8A32] shrink-0 mt-0.5" />
                  <span>{rec}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
