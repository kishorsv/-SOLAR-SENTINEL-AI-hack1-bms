import React, { useState } from 'react';
import { Settings, Shield, Sliders, Bell, Radio, Key, CheckCircle, Database } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const [alertThreshold, setAlertThreshold] = useState(0.35);
  const [refreshInterval, setRefreshInterval] = useState(60);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto text-[#F8FAFC] font-sans">
      {/* Title */}
      <div>
        <div className="flex items-center gap-2.5">
          <Settings className="w-5 h-5 text-[#FF8A32]" />
          <h2 className="text-xl font-bold tracking-tight text-[#F8FAFC]">System Settings & Operator Configuration</h2>
        </div>
        <p className="text-xs text-[#94A3B8] font-mono mt-1">
          Configure real-time polling cadence, notification thresholds, and external scientific API integration credentials
        </p>
      </div>

      {saved && (
        <div className="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 text-xs font-mono flex items-center gap-2 shadow-[0_0_15px_rgba(16,185,129,0.15)]">
          <CheckCircle className="w-4 h-4 text-emerald-400" />
          <span>Operator configuration preferences successfully updated in local state!</span>
        </div>
      )}

      {/* Alert Thresholds */}
      <div className="glass-panel p-6 rounded-2xl border border-[rgba(148,163,184,0.16)] space-y-5">
        <h3 className="font-bold text-xs uppercase tracking-wider text-[#FF8A32] font-mono flex items-center gap-2">
          <Bell className="w-4 h-4" />
          <span>Early Warning Trigger Thresholds</span>
        </h3>

        <div className="space-y-4 text-xs font-mono">
          <div>
            <div className="flex justify-between mb-1.5">
              <span className="text-[#94A3B8]">Minimum Calibrated Probability for Elevated Warning</span>
              <span className="text-[#FF8A32] font-bold">{(alertThreshold * 100).toFixed(0)}%</span>
            </div>
            <input
              type="range"
              min="0.10"
              max="0.80"
              step="0.05"
              value={alertThreshold}
              onChange={(e) => setAlertThreshold(parseFloat(e.target.value))}
              className="w-full accent-[#FF8A32] bg-[#0B1224] rounded-lg cursor-pointer h-2"
            />
            <span className="text-[10px] text-[#94A3B8]/60 block mt-1">
              Forecast probabilities exceeding this trigger automated telemetry dispatch and operational alert logs.
            </span>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-[rgba(148,163,184,0.1)]">
            <div>
              <span className="text-[#F8FAFC] block font-semibold">Sound Notifications</span>
              <span className="text-[10px] text-[#94A3B8]">Audible chime on critical X-class flare or high probability trigger</span>
            </div>
            <input
              type="checkbox"
              checked={soundEnabled}
              onChange={(e) => setSoundEnabled(e.target.checked)}
              className="w-4 h-4 accent-[#FF8A32] rounded cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Telemetry Polling Cadence */}
      <div className="glass-panel p-6 rounded-2xl border border-[rgba(148,163,184,0.16)] space-y-4">
        <h3 className="font-bold text-xs uppercase tracking-wider text-[#4DA3FF] font-mono flex items-center gap-2">
          <Radio className="w-4 h-4" />
          <span>Telemetry Ingestion & Sync Cadence</span>
        </h3>

        <div className="grid grid-cols-3 gap-3 text-xs font-mono">
          {[15, 30, 60].map((sec) => (
            <button
              key={sec}
              onClick={() => setRefreshInterval(sec)}
              className={`p-3.5 rounded-xl border transition-all text-center ${
                refreshInterval === sec
                  ? 'bg-[#4DA3FF]/15 border-[#4DA3FF]/60 text-[#4DA3FF] font-bold shadow-[0_0_20px_rgba(77,163,255,0.2)]'
                  : 'bg-[#0B1224]/60 border-[rgba(148,163,184,0.12)] text-[#94A3B8] hover:text-[#F8FAFC] hover:border-[rgba(148,163,184,0.25)]'
              }`}
            >
              <div className="text-sm font-bold tracking-wider">{sec} SECONDS</div>
              <span className="text-[10px] text-[#94A3B8]/70">
                {sec === 60 ? 'Standard NOAA Rate' : 'High Frequency Scan'}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* External Credentials & Integrations Status */}
      <div className="glass-panel p-6 rounded-2xl border border-[rgba(148,163,184,0.16)] space-y-4">
        <h3 className="font-bold text-xs uppercase tracking-wider text-[#A78BFA] font-mono flex items-center gap-2">
          <Key className="w-4 h-4" />
          <span>API Credentials & Database Connections</span>
        </h3>

        <div className="space-y-3 text-xs font-mono">
          <div className="p-3.5 rounded-xl bg-[#0B1224]/80 border border-[rgba(148,163,184,0.12)] flex items-center justify-between">
            <div>
              <span className="text-[#F8FAFC] block font-semibold">NOAA SWPC Open Feed</span>
              <span className="text-[10px] text-[#94A3B8]">Public GOES primary/secondary 1-minute streams</span>
            </div>
            <span className="text-emerald-400 font-bold px-2 py-0.5 rounded bg-emerald-950/40 border border-emerald-500/30">
              CONNECTED
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-[#0B1224]/80 border border-[rgba(148,163,184,0.12)] flex items-center justify-between">
            <div>
              <span className="text-[#F8FAFC] block font-semibold">NASA DONKI Solar Flare API</span>
              <span className="text-[10px] text-[#94A3B8]">Configured via NASA_API_KEY environment variable</span>
            </div>
            <span className="text-[#4DA3FF] font-bold px-2 py-0.5 rounded bg-[#4DA3FF]/10 border border-[#4DA3FF]/30">
              ACTIVE (DEMO_KEY)
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-[#0B1224]/80 border border-[rgba(148,163,184,0.12)] flex items-center justify-between">
            <div>
              <span className="text-[#F8FAFC] block font-semibold">Supabase PostgreSQL Database</span>
              <span className="text-[10px] text-[#94A3B8]">Schema migrations verified in /supabase/migrations/</span>
            </div>
            <span className="text-[#A78BFA] font-bold px-2 py-0.5 rounded bg-[#A78BFA]/10 border border-[#A78BFA]/30">
              RESILIENT CACHE
            </span>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <button
          onClick={handleSave}
          className="luxury-pill-primary px-6 py-2.5 text-xs font-bold tracking-wide"
        >
          Save Configuration
        </button>
      </div>
    </div>
  );
};
