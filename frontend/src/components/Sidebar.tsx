import React from 'react';
import {
  LayoutDashboard,
  Telescope,
  BrainCircuit,
  Flame,
  LineChart,
  Award,
  Bell,
  Database,
  BookOpen,
  Settings,
  ChevronLeft,
  ChevronRight,
  Sun,
  Cpu,
  Globe,
  ShieldAlert,
  FileCheck
} from 'lucide-react';

interface SidebarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentPage,
  onNavigate,
  collapsed,
  onToggleCollapse,
}) => {
  const navItems = [
    { id: 'landing', label: 'Mission Overview', icon: Sun, tag: 'Intro' },
    { id: 'overview', label: 'Mission Control', icon: LayoutDashboard, tag: 'Live' },
    { id: 'observatory', label: 'Solar Observatory', icon: Telescope, tag: 'GOES' },
    { id: 'forecast', label: 'AI Forecast Center', icon: BrainCircuit, tag: '24h ML' },
    { id: 'digital-twin', label: 'Impact Digital Twin', icon: Cpu, tag: 'Sim' },
    { id: 'impact-map', label: 'Global Impact Map', icon: Globe, tag: 'Geo' },
    { id: 'sectors', label: 'Sector Risk Engine', icon: ShieldAlert, tag: 'Impact' },
    { id: 'events', label: 'Event Intelligence', icon: Flame, tag: 'DONKI' },
    { id: 'audit', label: 'Prediction Audit', icon: FileCheck, tag: 'Verify' },
    { id: 'analytics', label: 'Historical Analytics', icon: LineChart, tag: 'Cycles' },
    { id: 'performance', label: 'Model Performance', icon: Award, tag: 'STARFORGE' },
    { id: 'alerts', label: 'Alert Intelligence', icon: Bell, tag: 'Risk' },
    { id: 'data', label: 'Data Observatory', icon: Database, tag: 'Health' },
    { id: 'methodology', label: 'Methodology', icon: BookOpen, tag: 'Science' },
    { id: 'settings', label: 'Settings', icon: Settings, tag: 'Config' },
  ];

  return (
    <aside
      className={`h-[calc(100vh-61px)] sticky top-[61px] flex flex-col justify-between bg-[#070B16] border-r border-[rgba(148,163,184,0.16)] transition-all duration-300 z-30 ${
        collapsed ? 'w-16' : 'w-64'
      }`}
    >
      <div className="p-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                isActive
                  ? 'bg-[#111B30] text-[#FF8A32] border border-[rgba(255,138,50,0.3)] shadow-[0_2px_12px_rgba(0,0,0,0.3)]'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#0B1224] border border-transparent'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#FF8A32]' : 'text-[#94A3B8]'}`} />
              {!collapsed && (
                <div className="flex items-center justify-between w-full">
                  <span className="truncate">{item.label}</span>
                  {item.tag && (
                    <span
                      className={`text-[9px] font-mono px-1.5 py-0.5 rounded shrink-0 ${
                        isActive
                          ? 'bg-[#FF8A32]/15 text-[#FF8A32] border border-[#FF8A32]/25'
                          : 'bg-[#0B1224] text-[#64748B] border border-[rgba(148,163,184,0.1)]'
                      }`}
                    >
                      {item.tag}
                    </span>
                  )}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Collapse & Verification Pill Badge */}
      <div className="p-3 border-t border-[rgba(148,163,184,0.12)] space-y-2">
        {!collapsed && (
          <div className="p-3 rounded-2xl bg-[#0B1224] border border-[rgba(148,163,184,0.14)] text-[11px] font-mono">
            <div className="flex items-center justify-between text-[#FF8A32] font-semibold mb-1">
              <span>STARFORGE SW-2</span>
              <span className="text-emerald-400 text-[10px] bg-emerald-950/60 px-1.5 py-0.5 rounded border border-emerald-500/30">
                VERIFIED
              </span>
            </div>
            <p className="text-[#94A3B8] text-[10px] leading-relaxed">
              Brier: 0.0069 (+8.86%) • TSS: 0.7129
            </p>
          </div>
        )}

        <button
          onClick={onToggleCollapse}
          className="w-full flex items-center justify-center p-2 rounded-xl bg-[#0B1224] text-[#94A3B8] hover:text-[#F8FAFC] border border-[rgba(148,163,184,0.12)] transition-all"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>
    </aside>
  );
};
