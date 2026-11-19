import React from 'react';
import { LineChart as LineChartIcon, BarChart3, PieChart as PieChartIcon, Calendar, TrendingUp } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  AreaChart,
  Area,
} from 'recharts';

export const HistoricalAnalytics: React.FC = () => {
  // Monthly solar flare distribution across Solar Cycle 25
  const monthlyData = [
    { month: '2024-01', cFlares: 78, mFlares: 14, xFlares: 2 },
    { month: '2024-03', cFlares: 92, mFlares: 22, xFlares: 4 },
    { month: '2024-05', cFlares: 145, mFlares: 38, xFlares: 8 },
    { month: '2024-07', cFlares: 110, mFlares: 26, xFlares: 3 },
    { month: '2024-09', cFlares: 125, mFlares: 29, xFlares: 5 },
    { month: '2024-11', cFlares: 138, mFlares: 34, xFlares: 6 },
    { month: '2025-02', cFlares: 130, mFlares: 31, xFlares: 4 },
    { month: '2025-06', cFlares: 160, mFlares: 42, xFlares: 7 },
    { month: '2025-10', cFlares: 140, mFlares: 35, xFlares: 5 },
    { month: '2026-02', cFlares: 122, mFlares: 28, xFlares: 3 },
    { month: '2026-06', cFlares: 115, mFlares: 25, xFlares: 3 },
    { month: '2026-10', cFlares: 98, mFlares: 18, xFlares: 2 },
  ];

  // 27-day solar rotation periodicity trend
  const rotationData = Array.from({ length: 28 }, (_, i) => ({
    day: `Day ${i + 1}`,
    activityIndex: 20 + 45 * Math.sin((i / 27.275) * 2 * Math.PI) + 15 * Math.sin((i / 13.6) * 2 * Math.PI) + (i % 5) * 3,
  }));

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto text-[#F8FAFC]">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[rgba(148,163,184,0.1)]">
        <div>
          <div className="flex items-center gap-2.5">
            <LineChartIcon className="w-5 h-5 text-[#A78BFA]" />
            <h2 className="text-xl font-bold tracking-tight text-[#F8FAFC]">Historical Solar Cycle Analytics</h2>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#111B30] text-[#A78BFA] border border-[#A78BFA]/30">
              SOLAR CYCLE 25
            </span>
          </div>
          <p className="text-xs text-[#94A3B8] font-mono mt-0.5">
            Long-term flare distributions, active region recurrence trends, and 27-day synodic solar rotation periodicity
          </p>
        </div>
      </div>

      {/* Monthly Flare Histogram */}
      <div className="glass-panel p-6 rounded-3xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#FF8A32]" />
            <h3 className="font-bold text-sm tracking-wide text-[#F8FAFC]">
              Monthly Flare Counts by Classification (2024–2026)
            </h3>
          </div>
          <span className="text-xs font-mono text-[#94A3B8]">Solar Maximum Epoch</span>
        </div>

        <div className="h-72 w-full pt-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" opacity={0.6} />
              <XAxis dataKey="month" stroke="#64748B" tick={{ fontSize: 10, fill: '#64748B' }} />
              <YAxis stroke="#64748B" tick={{ fontSize: 10, fill: '#64748B' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#070B16',
                  borderColor: 'rgba(148,163,184,0.2)',
                  borderRadius: '16px',
                  fontSize: '11px',
                  fontFamily: 'monospace',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '11px', fontFamily: 'monospace' }} />
              <Bar dataKey="cFlares" name="C-Class (Minor)" fill="#4DA3FF" radius={[4, 4, 0, 0]} stackId="a" />
              <Bar dataKey="mFlares" name="M-Class (Significant)" fill="#FF8A32" radius={[4, 4, 0, 0]} stackId="a" />
              <Bar dataKey="xFlares" name="X-Class (Major)" fill="#F43F5E" radius={[4, 4, 0, 0]} stackId="a" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 27-Day Solar Synodic Rotation Periodicity */}
      <div className="glass-panel p-6 rounded-3xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#4DA3FF]" />
            <h3 className="font-bold text-sm tracking-wide text-[#F8FAFC]">
              27.3-Day Synodic Solar Rotation Modulation Curve
            </h3>
          </div>
          <span className="text-xs font-mono text-[#94A3B8]">Active Photosphere Longitude</span>
        </div>

        <div className="h-64 w-full pt-4">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={rotationData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="rotationGlow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4DA3FF" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#4DA3FF" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" opacity={0.6} />
              <XAxis dataKey="day" stroke="#64748B" tick={{ fontSize: 10, fill: '#64748B' }} />
              <YAxis stroke="#64748B" tick={{ fontSize: 10, fill: '#64748B' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#070B16',
                  borderColor: 'rgba(148,163,184,0.2)',
                  borderRadius: '16px',
                  fontSize: '11px',
                  fontFamily: 'monospace',
                }}
              />
              <Area type="monotone" dataKey="activityIndex" name="Flaring Potential Index" stroke="#4DA3FF" strokeWidth={2} fillOpacity={1} fill="url(#rotationGlow)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
