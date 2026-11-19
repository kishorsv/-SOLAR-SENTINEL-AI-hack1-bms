import React, { useState } from 'react';
import { Flame, Search, Filter, Calendar, ExternalLink, Globe, Sparkles } from 'lucide-react';
import { FlareEvent } from '../types';
import { FlareClassBadge } from '../components/StatusBadge';

interface SolarEventIntelligenceProps {
  events: FlareEvent[];
  onRefresh: () => void;
}

export const SolarEventIntelligence: React.FC<SolarEventIntelligenceProps> = ({
  events,
  onRefresh,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [classFilter, setClassFilter] = useState<'ALL' | 'C' | 'M' | 'X'>('ALL');
  const [selectedEvent, setSelectedEvent] = useState<FlareEvent | null>(events[0] || null);

  const filteredEvents = events.filter((ev) => {
    const matchesSearch =
      ev.active_region?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ev.external_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ev.flare_class?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesClass =
      classFilter === 'ALL' ? true : ev.flare_class.startsWith(classFilter);

    return matchesSearch && matchesClass;
  });

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto text-[#F8FAFC]">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[rgba(148,163,184,0.1)]">
        <div>
          <div className="flex items-center gap-2.5">
            <Flame className="w-5 h-5 text-[#FF8A32]" />
            <h2 className="text-xl font-bold tracking-tight text-[#F8FAFC]">Solar Event Intelligence</h2>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#111B30] text-[#FF8A32] border border-[#FF8A32]/30">
              NASA DONKI • NOAA
            </span>
          </div>
          <p className="text-xs text-[#94A3B8] font-mono mt-0.5">
            Historical and recently observed solar flare catalogue with active region coordinates and irradiance telemetry
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-3xl glass-panel">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search active region (e.g. AR 3889), flare class, or ID..."
            className="w-full bg-[#0B1224] border border-[rgba(148,163,184,0.18)] rounded-full pl-10 pr-4 py-2 text-xs text-[#F8FAFC] placeholder-[#94A3B8] focus:outline-none focus:border-[#4DA3FF] transition-all font-mono"
          />
        </div>

        {/* Flare Class Filter Pills */}
        <div className="flex items-center gap-1.5 p-1 rounded-full bg-[#0B1224] border border-[rgba(148,163,184,0.16)] text-xs font-mono">
          <span className="text-[#94A3B8] px-2 text-[11px]">CLASS:</span>
          {(['ALL', 'C', 'M', 'X'] as const).map((cls) => (
            <button
              key={cls}
              onClick={() => setClassFilter(cls)}
              className={`px-3 py-1 rounded-full transition-all ${
                classFilter === cls
                  ? cls === 'X'
                    ? 'bg-[#F43F5E] text-white font-bold'
                    : cls === 'M'
                    ? 'bg-[#FF8A32] text-[#070B16] font-bold'
                    : 'bg-[#4DA3FF] text-[#070B16] font-bold'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              {cls}
            </button>
          ))}
        </div>
      </div>

      {/* Two Column Layout: Event List & Detailed Event Inspection */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Event List */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-3xl space-y-3">
          <div className="flex items-center justify-between text-xs font-mono text-[#94A3B8] border-b border-[rgba(148,163,184,0.12)] pb-2.5">
            <span>SHOWING {filteredEvents.length} SOLAR FLARE EVENTS</span>
            <span>SORTED BY PEAK TIME</span>
          </div>

          <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
            {filteredEvents.map((ev) => {
              const isSelected = selectedEvent?.external_id === ev.external_id;
              return (
                <div
                  key={ev.external_id}
                  onClick={() => setSelectedEvent(ev)}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between text-xs font-mono ${
                    isSelected
                      ? 'bg-[#111B30] border-[#FF8A32]/40 shadow-[0_2px_12px_rgba(0,0,0,0.4)]'
                      : 'bg-[#0B1224]/80 border-[rgba(148,163,184,0.14)] hover:border-[rgba(148,163,184,0.3)]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <FlareClassBadge flareClass={ev.flare_class} />
                    <div>
                      <div className="font-bold text-[#F8FAFC]">{ev.active_region || 'Unnumbered Active Region'}</div>
                      <div className="text-[10px] text-[#94A3B8]">
                        Peak: {new Date(ev.peak_time).toLocaleString()}
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[11px] text-[#F8FAFC] font-semibold block">
                      {ev.source_location || 'Disc Center'}
                    </span>
                    <span className="text-[10px] text-[#4DA3FF]">{ev.source}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Event Detail Inspector */}
        <div className="glass-panel-glow p-6 rounded-3xl space-y-5 flex flex-col justify-between">
          {selectedEvent ? (
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-[rgba(148,163,184,0.12)] pb-3">
                <span className="text-xs font-mono text-[#94A3B8] uppercase tracking-wider">Event Dossier</span>
                <FlareClassBadge flareClass={selectedEvent.flare_class} />
              </div>

              <div>
                <h3 className="text-xl font-bold font-mono text-[#F8FAFC]">{selectedEvent.active_region}</h3>
                <span className="text-xs font-mono text-[#94A3B8]">{selectedEvent.external_id}</span>
              </div>

              <div className="space-y-3 text-xs font-mono">
                <div className="p-3 rounded-2xl bg-[#0B1224] border border-[rgba(148,163,184,0.16)]">
                  <span className="text-[#94A3B8] block text-[10px]">PEAK TIME (UTC)</span>
                  <span className="text-[#F8FAFC] font-semibold">{new Date(selectedEvent.peak_time).toUTCString()}</span>
                </div>

                <div className="p-3 rounded-2xl bg-[#0B1224] border border-[rgba(148,163,184,0.16)]">
                  <span className="text-[#94A3B8] block text-[10px]">START TIME (UTC)</span>
                  <span className="text-[#F8FAFC] font-semibold">{new Date(selectedEvent.start_time).toUTCString()}</span>
                </div>

                {selectedEvent.end_time && (
                  <div className="p-3 rounded-2xl bg-[#0B1224] border border-[rgba(148,163,184,0.16)]">
                    <span className="text-[#94A3B8] block text-[10px]">END TIME (UTC)</span>
                    <span className="text-[#F8FAFC] font-semibold">{new Date(selectedEvent.end_time).toUTCString()}</span>
                  </div>
                )}

                <div className="p-3 rounded-2xl bg-[#0B1224] border border-[rgba(148,163,184,0.16)]">
                  <span className="text-[#94A3B8] block text-[10px]">SOLAR DISC LOCATION</span>
                  <span className="text-[#FF8A32] font-semibold">{selectedEvent.source_location || 'Disk Centre'}</span>
                </div>

                <div className="p-3 rounded-2xl bg-[#0B1224] border border-[rgba(148,163,184,0.16)]">
                  <span className="text-[#94A3B8] block text-[10px]">PRIMARY INSTRUMENT</span>
                  <span className="text-[#4DA3FF] font-semibold">
                    {selectedEvent.instruments?.join(', ') || 'GOES-16: XRS 0.1-0.8 nm'}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="py-12 text-center text-[#94A3B8] font-mono text-xs">Select an event to view full telemetry</div>
          )}

          <div className="pt-4 border-t border-[rgba(148,163,184,0.12)] text-xs font-mono flex items-center justify-between text-[#94A3B8]">
            <span>NASA DONKI Database</span>
            <a
              href="https://kauai.ccmc.gsfc.nasa.gov/DONKI/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-[#4DA3FF] hover:underline"
            >
              <span>Portal</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
