import React, { useState, useEffect } from 'react';
import {
  Radio,
  AlertTriangle,
  Sparkles,
  Activity,
  ShieldCheck,
  Sun,
  LayoutDashboard,
  Telescope,
  BrainCircuit,
  Flame,
  LineChart,
  Award,
  Bell,
  Database,
  Menu,
  X,
} from 'lucide-react';
import { Observation, ForecastPrediction } from '../types';
import { StatusBadge, FlareClassBadge } from './StatusBadge';

interface NavbarProps {
  latestObs: Observation | null;
  forecast: ForecastPrediction | null;
  onOpenAssistant: () => void;
  onNavigate: (page: string) => void;
  currentPage?: string;
  activeAlertsCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  latestObs,
  forecast,
  onOpenAssistant,
  onNavigate,
  currentPage = 'landing',
  activeAlertsCount,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { id: 'landing', label: 'Overview' },
    { id: 'overview', label: 'Command' },
    { id: 'observatory', label: 'Observatory' },
    { id: 'forecast', label: 'AI Forecast' },
    { id: 'digital-twin', label: 'Digital Twin' },
    { id: 'impact-map', label: 'Global Map' },
    { id: 'sectors', label: 'Sector Risks' },
    { id: 'events', label: 'Events' },
    { id: 'audit', label: 'Audit Lab' },
    { id: 'performance', label: 'Model Lab' },
    { id: 'alerts', label: 'Alerts' },
    { id: 'data', label: 'Data Health' },
  ];

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? 'bg-[#070B16]/90 backdrop-blur-xl border-b border-[rgba(148,163,184,0.16)] shadow-[0_4px_30px_rgba(0,0,0,0.5)]'
          : 'bg-[#070B16]/60 backdrop-blur-md border-b border-[rgba(148,163,184,0.08)]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
        {/* Brand / Logo */}
        <div
          className="flex items-center gap-3 cursor-pointer select-none"
          onClick={() => onNavigate('landing')}
        >
          <div className="relative flex items-center justify-center w-9 h-9 rounded-full bg-[#111B30] border border-[rgba(255,138,50,0.4)] shadow-[0_0_15px_rgba(255,138,50,0.25)]">
            <Sun className="w-5 h-5 text-[#FF8A32] animate-spin-slow" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold tracking-widest text-sm text-[#F8FAFC]">
                SOLAR SENTINEL
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#111B30] text-[#FF8A32] border border-[rgba(255,138,50,0.3)]">
                AI SW-2
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#94A3B8]">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>SYSTEM STATUS • NOMINAL</span>
            </div>
          </div>
        </div>

        {/* NOVA-style Centered Floating Nav Pill Cluster (Desktop) */}
        <div className="hidden xl:flex items-center p-1 rounded-full glass-pill-nav">
          {navLinks.map((tab) => {
            const isActive = currentPage === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onNavigate(tab.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-[#111B30] text-[#FF8A32] shadow-[0_2px_10px_rgba(0,0,0,0.4)] border border-[rgba(255,138,50,0.35)]'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#111B30]/50'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Real-time Telemetry Mini Ticker & Action Controls */}
        <div className="flex items-center gap-3">
          {/* Telemetry pill */}
          <div className="hidden md:flex items-center gap-3 px-3 py-1.5 rounded-full bg-[#0B1224] border border-[rgba(148,163,184,0.16)] text-xs font-mono">
            <div className="flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-[#FF8A32]" />
              <span className="text-[#F8FAFC] font-semibold">
                {latestObs?.xrs_b ? latestObs.xrs_b.toExponential(2) : '3.40e-06'}
              </span>
              <FlareClassBadge flareClass={latestObs?.flare_class || 'C3.4'} />
            </div>
            <div className="h-3 w-px bg-slate-800" />
            <div className="flex items-center gap-1.5">
              <span className="text-[#94A3B8]">24H:</span>
              <span className="text-[#FF8A32] font-bold">
                {forecast ? `${(forecast.probability * 100).toFixed(1)}%` : '18.4%'}
              </span>
            </div>
          </div>

          {/* Active Alerts Bell */}
          <button
            onClick={() => onNavigate('alerts')}
            className="relative p-2 rounded-full bg-[#0B1224] border border-[rgba(148,163,184,0.16)] hover:border-[rgba(255,138,50,0.4)] text-[#94A3B8] hover:text-[#FF8A32] transition-all"
            title="Active Space Weather Alerts"
          >
            <AlertTriangle className="w-4 h-4" />
            {activeAlertsCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 flex items-center justify-center text-[10px] font-bold text-[#070B16] bg-[#FF8A32] rounded-full animate-pulse">
                {activeAlertsCount}
              </span>
            )}
          </button>

          {/* AI Assistant Launcher Pill */}
          <button
            onClick={onOpenAssistant}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#111B30] hover:bg-[#172545] border border-[rgba(77,163,255,0.35)] text-[#4DA3FF] text-xs font-medium shadow-[0_2px_12px_rgba(77,163,255,0.15)] transition-all"
          >
            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
            <span className="hidden sm:inline">AI Scientific Assistant</span>
          </button>

          {/* Mobile Menu Toggle Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="xl:hidden p-2 rounded-full bg-[#0B1224] border border-[rgba(148,163,184,0.16)] text-[#94A3B8]"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileMenuOpen && (
        <div className="xl:hidden px-4 py-3 bg-[#070B16]/95 border-b border-[rgba(148,163,184,0.16)] space-y-1">
          {navLinks.map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                onNavigate(tab.id);
                setMobileMenuOpen(false);
              }}
              className={`w-full text-left px-3 py-2 rounded-lg text-xs font-mono transition-all ${
                currentPage === tab.id
                  ? 'bg-[#111B30] text-[#FF8A32] border border-[rgba(255,138,50,0.3)]'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}
    </header>
  );
};
