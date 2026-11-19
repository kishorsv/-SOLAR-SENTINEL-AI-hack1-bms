import React, { useState } from 'react';
import { Bell, AlertTriangle, CheckCircle, ShieldAlert, Radio, Volume2, Sliders } from 'lucide-react';
import { SolarAlert } from '../types';
import { acknowledgeAlert } from '../services/api';

interface AlertIntelligenceProps {
  alerts: SolarAlert[];
  onRefresh: () => void;
}

export const AlertIntelligence: React.FC<AlertIntelligenceProps> = ({ alerts, onRefresh }) => {
  const [filter, setFilter] = useState<'ALL' | 'UNACKNOWLEDGED' | 'CRITICAL' | 'ELEVATED'>('ALL');
  const [localAlerts, setLocalAlerts] = useState<SolarAlert[]>(alerts);

  const handleAcknowledge = async (id: number) => {
    await acknowledgeAlert(id);
    setLocalAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, acknowledged: true } : a))
    );
  };

  const filtered = localAlerts.filter((a) => {
    if (filter === 'UNACKNOWLEDGED') return !a.acknowledged;
    if (filter === 'CRITICAL') return a.severity === 'CRITICAL';
    if (filter === 'ELEVATED') return a.severity === 'ELEVATED';
    return true;
  });

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto text-[#F8FAFC]">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[rgba(148,163,184,0.1)]">
        <div>
          <div className="flex items-center gap-2.5">
            <Bell className="w-5 h-5 text-[#FF8A32]" />
            <h2 className="text-xl font-bold tracking-tight text-[#F8FAFC]">
              Alert Intelligence & Early Warning Warnings
            </h2>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#111B30] text-[#FF8A32] border border-[#FF8A32]/30">
              EARLY WARNING
            </span>
          </div>
          <p className="text-xs text-[#94A3B8] font-mono mt-0.5">
            Autonomous notifications triggered by verified observational flare spikes and calibrated 24h risk thresholds
          </p>
        </div>
      </div>

      {/* Filter Chips */}
      <div className="flex items-center gap-2 p-1 rounded-full bg-[#0B1224] border border-[rgba(148,163,184,0.16)] text-xs font-mono w-fit">
        {(['ALL', 'UNACKNOWLEDGED', 'CRITICAL', 'ELEVATED'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3.5 py-1 rounded-full transition-all ${
              filter === f ? 'bg-[#FF8A32] text-[#070B16] font-bold shadow-[0_2px_10px_rgba(255,138,50,0.3)]' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Alert Cards Feed */}
      <div className="space-y-3">
        {filtered.map((alert) => {
          let sevColor = 'border-[rgba(148,163,184,0.14)] bg-[#0B1224]/80 text-[#F8FAFC]';
          if (alert.severity === 'CRITICAL') {
            sevColor = 'border-rose-500/35 bg-rose-950/20 text-rose-200 shadow-[0_4px_20px_rgba(0,0,0,0.4)]';
          } else if (alert.severity === 'ELEVATED') {
            sevColor = 'border-[#FF8A32]/35 bg-orange-950/20 text-amber-200 shadow-[0_4px_20px_rgba(0,0,0,0.4)]';
          } else if (alert.severity === 'MODERATE') {
            sevColor = 'border-[#4DA3FF]/25 bg-blue-950/20 text-[#4DA3FF]';
          }

          return (
            <div
              key={alert.id}
              className={`p-4 rounded-3xl border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${sevColor}`}
            >
              <div className="flex items-start gap-3.5">
                <div className="p-2.5 rounded-2xl bg-[#070B16] shrink-0 mt-0.5 border border-[rgba(148,163,184,0.12)]">
                  <AlertTriangle className="w-5 h-5 text-current animate-pulse" />
                </div>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                    <span className="font-extrabold uppercase tracking-wide">{alert.alert_type}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-[#070B16] border border-current">
                      {alert.severity}
                    </span>
                    <span className="text-[#94A3B8] text-[10px]">
                      {new Date(alert.event_time).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed font-sans text-[#F8FAFC]">{alert.message}</p>
                </div>
              </div>

              <div className="shrink-0 flex items-center gap-2">
                {alert.acknowledged ? (
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-emerald-400 px-3 py-1 rounded-full bg-emerald-950/40 border border-emerald-500/25">
                    <CheckCircle className="w-3.5 h-3.5" />
                    <span>Acknowledged</span>
                  </span>
                ) : (
                  <button
                    onClick={() => handleAcknowledge(alert.id)}
                    className="luxury-pill-primary text-xs py-1.5 px-4"
                  >
                    Acknowledge
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
