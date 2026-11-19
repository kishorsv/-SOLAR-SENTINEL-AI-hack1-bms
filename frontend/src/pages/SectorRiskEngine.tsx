import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Radio,
  Compass,
  Satellite,
  Plane,
  Zap,
  Layers,
  CheckCircle2,
  AlertTriangle,
  Info,
  ArrowRight,
  TrendingUp,
  Activity
} from 'lucide-react';
import { SectorImpactRisk } from '../types';
import { fetchSectorImpactAssessments } from '../services/api';

export const SectorRiskEngine: React.FC = () => {
  const [sectors, setSectors] = useState<SectorImpactRisk[]>([]);
  const [selectedSectorId, setSelectedSectorId] = useState<string>('hf_comms');
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    loadSectors();
  }, []);

  const loadSectors = async () => {
    setLoading(true);
    try {
      const data = await fetchSectorImpactAssessments();
      setSectors(data);
      if (data.length > 0) {
        setSelectedSectorId(data[0].sector_id);
      }
    } catch (err) {
      console.error('Failed loading sector assessments', err);
    } finally {
      setLoading(false);
    }
  };

  const selectedSector = sectors.find((s) => s.sector_id === selectedSectorId) || sectors[0];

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
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[rgba(148,163,184,0.14)] pb-5">
        <div>
          <div className="flex items-center gap-3">
            <ShieldAlert className="w-6 h-6 text-[#FF8A32]" />
            <h1 className="text-2xl font-bold tracking-tight text-[#F8FAFC]">
              Infrastructure Impact Risk Engine
            </h1>
            <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-[#FF8A32]/15 text-[#FF8A32] border border-[#FF8A32]/30 font-semibold tracking-wide">
              5-SECTOR DECISION SUPPORT
            </span>
          </div>
          <p className="text-xs text-[#94A3B8] font-mono mt-1">
            Real-world space-weather vulnerability assessments grounded in physical coupling mechanisms and live telemetry
          </p>
        </div>

        <div className="p-3 rounded-2xl bg-[#0B1224] border border-[rgba(148,163,184,0.14)] text-xs font-mono text-[#94A3B8] flex items-center gap-2">
          <Activity className="w-4 h-4 text-[#4DA3FF]" />
          <span>Real-Time Coupling: <strong>Active Assessment</strong></span>
        </div>
      </div>

      {/* 5 Sector Navigation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
        {sectors.map((sec) => {
          const Icon = getSectorIcon(sec.sector_id);
          const isSelected = selectedSectorId === sec.sector_id;
          return (
            <button
              key={sec.sector_id}
              onClick={() => setSelectedSectorId(sec.sector_id)}
              className={`p-4 rounded-2xl text-left transition-all border flex flex-col justify-between ${
                isSelected
                  ? 'bg-[#111B30] border-[#FF8A32] shadow-[0_0_20px_rgba(255,138,50,0.15)] ring-1 ring-[#FF8A32]/50'
                  : 'bg-[#0B1224]/80 border-[rgba(148,163,184,0.12)] hover:border-[rgba(148,163,184,0.25)] text-[#94A3B8]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="p-2 rounded-xl bg-[#070B16] border border-[rgba(148,163,184,0.1)]">
                    <Icon className={`w-4 h-4 ${isSelected ? 'text-[#FF8A32]' : 'text-[#4DA3FF]'}`} />
                  </div>
                  <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border ${getRiskBadge(sec.risk_level)}`}>
                    {sec.risk_level}
                  </span>
                </div>
                <h4 className="text-xs font-bold text-[#F8FAFC] line-clamp-1">{sec.name}</h4>
              </div>

              <div className="mt-3 pt-2 border-t border-[rgba(148,163,184,0.08)] flex items-center justify-between text-[10px] font-mono">
                <span className="text-[#94A3B8]">Impact Score</span>
                <span className="font-bold text-[#F8FAFC]">{sec.score}/100</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Sector Deep Dossier */}
      {selectedSector && (
        <div className="glass-panel p-6 rounded-3xl border border-[rgba(148,163,184,0.16)] space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[rgba(148,163,184,0.1)] pb-4">
            <div>
              <div className="flex items-center gap-3">
                <span className={`text-xs font-mono font-bold px-3 py-1 rounded-full border ${getRiskBadge(selectedSector.risk_level)}`}>
                  {selectedSector.risk_level} • RISK SCORE {selectedSector.score}/100
                </span>
                <h2 className="text-xl font-bold text-[#F8FAFC]">{selectedSector.name}</h2>
              </div>
              <p className="text-xs text-[#94A3B8] font-mono mt-1">
                Physical Driver: <strong className="text-[#FF8A32]">{selectedSector.physical_driver}</strong>
              </p>
            </div>

            <div className="p-3 rounded-2xl bg-[#070B16] border border-[rgba(148,163,184,0.12)] text-xs font-mono space-y-1 text-right">
              <span className="text-[10px] text-[#94A3B8] block">Scientific Uncertainty:</span>
              <strong className="text-[#4DA3FF]">{selectedSector.uncertainty_level} UNCERTAINTY</strong>
            </div>
          </div>

          {/* Impact Mechanism & Observations */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-2xl bg-[#0B1224]/80 border border-[rgba(148,163,184,0.12)] space-y-2">
              <h4 className="font-bold text-[#4DA3FF] font-mono uppercase tracking-wider flex items-center gap-2">
                <Zap className="w-3.5 h-3.5" />
                <span>Physical Coupling Mechanism</span>
              </h4>
              <p className="text-[#94A3B8] leading-relaxed text-[11px]">
                {selectedSector.impact_mechanism}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#0B1224]/80 border border-[rgba(148,163,184,0.12)] space-y-2">
              <h4 className="font-bold text-[#FF8A32] font-mono uppercase tracking-wider flex items-center gap-2">
                <Activity className="w-3.5 h-3.5" />
                <span>Supporting Observations & Telemetry</span>
              </h4>
              <p className="text-[#94A3B8] leading-relaxed text-[11px]">
                {selectedSector.supporting_observations}
              </p>
              <div className="p-2.5 rounded-xl bg-[#070B16] border border-[rgba(148,163,184,0.1)] text-[#F8FAFC] text-[10px] font-mono">
                {selectedSector.severity_assumptions}
              </div>
            </div>
          </div>

          {/* Affected Systems & Mitigations */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {/* Affected Infrastructure */}
            <div className="p-4 rounded-2xl bg-[#0B1224]/80 border border-[rgba(148,163,184,0.12)] space-y-2">
              <h4 className="font-bold text-[#A78BFA] font-mono uppercase tracking-wider flex items-center gap-2">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Exposed Systems & Infrastructure</span>
              </h4>
              <div className="space-y-1.5">
                {selectedSector.affected_systems.map((sys, idx) => (
                  <div key={idx} className="flex items-center gap-2 p-2 rounded-xl bg-[#070B16] border border-[rgba(148,163,184,0.08)] text-[11px] text-[#94A3B8]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#A78BFA]" />
                    <span>{sys}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recommendations */}
            <div className="p-4 rounded-2xl bg-[#0B1224]/80 border border-[rgba(148,163,184,0.12)] space-y-2">
              <h4 className="font-bold text-emerald-400 font-mono uppercase tracking-wider flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Operational Mitigation Recommendations</span>
              </h4>
              <div className="space-y-1.5">
                {selectedSector.monitoring_recommendations.map((rec, idx) => (
                  <div key={idx} className="flex items-start gap-2 p-2 rounded-xl bg-[#070B16] border border-[rgba(148,163,184,0.08)] text-[11px] text-[#94A3B8]">
                    <ArrowRight className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{rec}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
