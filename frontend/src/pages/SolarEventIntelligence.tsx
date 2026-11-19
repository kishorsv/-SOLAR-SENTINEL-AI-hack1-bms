import React, { useState, useEffect } from 'react';
import { Flame, Search, Filter, Calendar, ExternalLink, Globe, Sparkles, Orbit, Compass, Zap } from 'lucide-react';
import { FlareEvent, CMEEvent, GeomagneticStormEvent } from '../types';
import { FlareClassBadge } from '../components/StatusBadge';
import { fetchAllSpaceWeatherEvents } from '../services/api';

interface SolarEventIntelligenceProps {
  events: FlareEvent[];
  onRefresh: () => void;
}

export const SolarEventIntelligence: React.FC<SolarEventIntelligenceProps> = ({
  events: initialFlares,
  onRefresh,
}) => {
  const [activeTab, setActiveTab] = useState<'FLARES' | 'CMES' | 'GSTS'>('FLARES');
  const [flares, setFlares] = useState<FlareEvent[]>(initialFlares);
  const [cmes, setCmes] = useState<CMEEvent[]>([]);
  const [gsts, setGsts] = useState<GeomagneticStormEvent[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [classFilter, setClassFilter] = useState<'ALL' | 'C' | 'M' | 'X'>('ALL');
  const [selectedFlare, setSelectedFlare] = useState<FlareEvent | null>(initialFlares[0] || null);
  const [selectedCme, setSelectedCme] = useState<CMEEvent | null>(null);

  useEffect(() => {
    loadAllEvents();
  }, []);

  const loadAllEvents = async () => {
    try {
      const data = await fetchAllSpaceWeatherEvents();
      setFlares(data.flares);
      setCmes(data.cmes);
      setGsts(data.geomagnetic_storms);
      if (data.flares.length > 0 && !selectedFlare) {
        setSelectedFlare(data.flares[0]);
      }
      if (data.cmes.length > 0) {
        setSelectedCme(data.cmes[0]);
      }
    } catch (err) {
      console.error('Failed loading events', err);
    }
  };

  const filteredFlares = flares.filter((ev) => {
    const matchesSearch =
      ev.active_region?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ev.external_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ev.flare_class?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesClass = classFilter === 'ALL' ? true : ev.flare_class.startsWith(classFilter);
    return matchesSearch && matchesClass;
  });

  const filteredCmes = cmes.filter((cme) => {
    return (
      cme.external_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (cme.source_location && cme.source_location.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  });

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto text-[#F8FAFC]">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[rgba(148,163,184,0.1)]">
        <div>
          <div className="flex items-center gap-2.5">
            <Flame className="w-5 h-5 text-[#FF8A32]" />
            <h2 className="text-xl font-bold tracking-tight text-[#F8FAFC]">Space Weather Event Intelligence</h2>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#111B30] text-[#FF8A32] border border-[#FF8A32]/30">
              NASA DONKI • NOAA SWPC
            </span>
          </div>
          <p className="text-xs text-[#94A3B8] font-mono mt-0.5">
            Synchronized event catalogues for Solar Flares (FLR), Coronal Mass Ejections (CME), and Geomagnetic Storms (GST)
          </p>
        </div>

        {/* Event Type Tabs */}
        <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-[#0B1224] border border-[rgba(148,163,184,0.16)] text-xs font-mono">
          <button
            onClick={() => setActiveTab('FLARES')}
            className={`px-3 py-1.5 rounded-xl transition-all ${
              activeTab === 'FLARES'
                ? 'bg-[#FF8A32] text-[#070B16] font-bold shadow-[0_2px_10px_rgba(255,138,50,0.3)]'
                : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            Solar Flares ({flares.length})
          </button>
          <button
            onClick={() => setActiveTab('CMES')}
            className={`px-3 py-1.5 rounded-xl transition-all ${
              activeTab === 'CMES'
                ? 'bg-[#4DA3FF] text-[#070B16] font-bold shadow-[0_2px_10px_rgba(77,163,255,0.3)]'
                : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            CMEs ({cmes.length})
          </button>
          <button
            onClick={() => setActiveTab('GSTS')}
            className={`px-3 py-1.5 rounded-xl transition-all ${
              activeTab === 'GSTS'
                ? 'bg-[#A78BFA] text-[#070B16] font-bold shadow-[0_2px_10px_rgba(167,139,250,0.3)]'
                : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            Geomagnetic Storms ({gsts.length})
          </button>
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
            placeholder="Search active region, flare class, CME ID, or coordinates..."
            className="w-full bg-[#0B1224] border border-[rgba(148,163,184,0.18)] rounded-full pl-10 pr-4 py-2 text-xs text-[#F8FAFC] placeholder-[#94A3B8] focus:outline-none focus:border-[#4DA3FF] transition-all font-mono"
          />
        </div>

        {activeTab === 'FLARES' && (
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
        )}
      </div>

      {/* TAB 1: Solar Flares */}
      {activeTab === 'FLARES' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Flare List */}
          <div className="lg:col-span-2 glass-panel p-6 rounded-3xl space-y-3">
            <div className="flex items-center justify-between text-xs font-mono text-[#94A3B8] border-b border-[rgba(148,163,184,0.12)] pb-2.5">
              <span>SHOWING {filteredFlares.length} SOLAR FLARE EVENTS</span>
              <span>SORTED BY PEAK TIME</span>
            </div>

            <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
              {filteredFlares.map((ev) => {
                const isSelected = selectedFlare?.external_id === ev.external_id;
                return (
                  <div
                    key={ev.external_id}
                    onClick={() => setSelectedFlare(ev)}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                      isSelected
                        ? 'bg-[#111B30] border-[#FF8A32] shadow-[0_2px_15px_rgba(255,138,50,0.15)] ring-1 ring-[#FF8A32]/40'
                        : 'bg-[#0B1224] border-[rgba(148,163,184,0.12)] hover:border-[rgba(148,163,184,0.25)]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <FlareClassBadge flareClass={ev.flare_class} />
                      <div>
                        <div className="font-bold text-xs font-mono text-[#F8FAFC]">{ev.active_region || 'AR 3889'}</div>
                        <div className="text-[11px] font-mono text-[#94A3B8]">
                          {new Date(ev.peak_time).toUTCString().slice(0, 22)}
                        </div>
                      </div>
                    </div>

                    <div className="text-right text-xs font-mono">
                      <span className="text-[#4DA3FF] block">{ev.source_location || 'Disk Centre'}</span>
                      <span className="text-[10px] text-[#94A3B8]">{ev.external_id}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Selected Flare Dossier */}
          <div>
            {selectedFlare ? (
              <div className="glass-panel p-6 rounded-3xl space-y-4 font-mono text-xs">
                <div className="flex items-center justify-between border-b border-[rgba(148,163,184,0.12)] pb-3">
                  <span className="text-[#94A3B8] uppercase text-[10px]">EVENT DOSSIER</span>
                  <FlareClassBadge flareClass={selectedFlare.flare_class} />
                </div>

                <div className="space-y-3">
                  <div>
                    <span className="text-[10px] text-[#94A3B8] block">ACTIVE REGION</span>
                    <strong className="text-sm text-[#F8FAFC]">{selectedFlare.active_region}</strong>
                  </div>

                  <div>
                    <span className="text-[10px] text-[#94A3B8] block">PEAK TIME (UTC)</span>
                    <strong className="text-xs text-[#FF8A32]">{new Date(selectedFlare.peak_time).toISOString()}</strong>
                  </div>

                  <div>
                    <span className="text-[10px] text-[#94A3B8] block">START / END TIME</span>
                    <span className="text-xs text-[#F8FAFC]">
                      {new Date(selectedFlare.start_time).toLocaleTimeString()} →{' '}
                      {selectedFlare.end_time ? new Date(selectedFlare.end_time).toLocaleTimeString() : 'In Progress'}
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] text-[#94A3B8] block">COORDINATES</span>
                    <span className="text-xs text-[#4DA3FF]">{selectedFlare.source_location || 'S14W22 (Disk Centre)'}</span>
                  </div>

                  <div>
                    <span className="text-[10px] text-[#94A3B8] block">DATA SOURCE</span>
                    <span className="text-[11px] text-[#94A3B8]">{selectedFlare.source}</span>
                  </div>
                </div>

                {selectedFlare.link && (
                  <div className="pt-3 border-t border-[rgba(148,163,184,0.1)]">
                    <a
                      href={selectedFlare.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full flex items-center justify-center gap-2 p-2.5 rounded-xl bg-[#0B1224] hover:bg-[#111B30] text-[#FF8A32] border border-[#FF8A32]/30 transition-all font-semibold"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Open NASA DONKI Record</span>
                    </a>
                  </div>
                )}
              </div>
            ) : (
              <div className="glass-panel p-6 rounded-3xl text-center text-xs text-[#94A3B8]">
                Select a flare event to inspect details.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: Coronal Mass Ejections (CMEs) */}
      {activeTab === 'CMES' && (
        <div className="glass-panel p-6 rounded-3xl space-y-4">
          <div className="flex items-center justify-between text-xs font-mono text-[#94A3B8] border-b border-[rgba(148,163,184,0.12)] pb-2.5">
            <span>NASA DONKI / SOHO LASCO CORONAL MASS EJECTION CATALOG</span>
            <span>SHOWING {filteredCmes.length} CMES</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredCmes.map((cme) => (
              <div
                key={cme.external_id}
                className="p-5 rounded-2xl bg-[#0B1224] border border-[rgba(148,163,184,0.14)] space-y-3 font-mono text-xs"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Orbit className="w-4 h-4 text-[#4DA3FF]" />
                    <span className="font-bold text-[#F8FAFC]">{cme.external_id}</span>
                  </div>
                  {cme.is_earth_directed ? (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-500/20 text-rose-400 border border-rose-500/40">
                      EARTH-DIRECTED
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-800 text-[#94A3B8]">
                      DEFLECTED / FLANK
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                  <div>
                    <span className="text-[10px] text-[#94A3B8] block">EXPANSION SPEED</span>
                    <strong className="text-emerald-400">{cme.speed_km_s} km/s</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#94A3B8] block">ANGULAR HALF-WIDTH</span>
                    <strong className="text-[#FF8A32]">{cme.half_angle_deg}°</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#94A3B8] block">EVENT TIME (UTC)</span>
                    <span className="text-[#94A3B8]">{new Date(cme.event_time).toLocaleDateString()} {new Date(cme.event_time).toLocaleTimeString()}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#94A3B8] block">SOURCE LOCATION</span>
                    <span className="text-[#4DA3FF]">{cme.source_location || 'Disk'}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: Geomagnetic Storms */}
      {activeTab === 'GSTS' && (
        <div className="glass-panel p-6 rounded-3xl space-y-4">
          <div className="flex items-center justify-between text-xs font-mono text-[#94A3B8] border-b border-[rgba(148,163,184,0.12)] pb-2.5">
            <span>NASA DONKI / NOAA PLANETARY KP GEOMAGNETIC STORM LOG</span>
            <span>SHOWING {gsts.length} STORMS</span>
          </div>

          <div className="space-y-3">
            {gsts.map((gst) => (
              <div
                key={gst.external_id}
                className="p-5 rounded-2xl bg-[#0B1224] border border-[rgba(148,163,184,0.14)] flex flex-col md:flex-row md:items-center justify-between gap-4 font-mono text-xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5">
                    <Zap className="w-4 h-4 text-[#A78BFA]" />
                    <span className="font-bold text-[#F8FAFC]">{gst.external_id}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#A78BFA]/20 text-[#A78BFA] border border-[#A78BFA]/30">
                      NOAA {gst.g_scale} (Kp={gst.max_kp})
                    </span>
                  </div>
                  <p className="text-[11px] text-[#94A3B8] font-sans">{gst.summary}</p>
                </div>

                <div className="text-right text-[11px] text-[#94A3B8] shrink-0">
                  <div>Onset: <span className="text-[#F8FAFC]">{new Date(gst.start_time).toLocaleString()}</span></div>
                  <div>Source: <span className="text-[#4DA3FF]">{gst.source}</span></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
