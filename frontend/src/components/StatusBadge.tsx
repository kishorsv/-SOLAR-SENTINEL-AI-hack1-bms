import React from 'react';
import { RiskLevel } from '../types';

interface StatusBadgeProps {
  level: RiskLevel;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ level, className = '' }) => {
  const configs: Record<RiskLevel, { bg: string; text: string; border: string; glow: string; dot: string }> = {
    QUIET: {
      bg: 'bg-emerald-950/40',
      text: 'text-emerald-300',
      border: 'border-emerald-500/20',
      glow: 'shadow-[0_2px_8px_rgba(16,185,129,0.15)]',
      dot: 'bg-emerald-400',
    },
    LOW: {
      bg: 'bg-blue-950/40',
      text: 'text-[#4DA3FF]',
      border: 'border-[#4DA3FF]/25',
      glow: 'shadow-[0_2px_8px_rgba(77,163,255,0.15)]',
      dot: 'bg-[#4DA3FF]',
    },
    MODERATE: {
      bg: 'bg-amber-950/40',
      text: 'text-amber-300',
      border: 'border-amber-500/25',
      glow: 'shadow-[0_2px_10px_rgba(245,158,11,0.18)]',
      dot: 'bg-amber-400',
    },
    ELEVATED: {
      bg: 'bg-orange-950/50',
      text: 'text-[#FF8A32]',
      border: 'border-[#FF8A32]/35',
      glow: 'shadow-[0_2px_12px_rgba(255,138,50,0.25)]',
      dot: 'bg-[#FF8A32]',
    },
    HIGH: {
      bg: 'bg-rose-950/50',
      text: 'text-rose-300',
      border: 'border-rose-500/40',
      glow: 'shadow-[0_2px_14px_rgba(244,63,94,0.3)]',
      dot: 'bg-rose-400',
    },
  };

  const c = configs[level] || configs.QUIET;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[11px] font-mono tracking-wider uppercase border ${c.bg} ${c.text} ${c.border} ${c.glow} ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${c.dot} animate-pulse`} />
      <span>{level} RISK</span>
    </span>
  );
};

export const FlareClassBadge: React.FC<{ flareClass: string; className?: string }> = ({
  flareClass,
  className = '',
}) => {
  let color = 'text-emerald-300 border-emerald-500/20 bg-emerald-950/30';
  if (flareClass.startsWith('B')) {
    color = 'text-[#4DA3FF] border-[#4DA3FF]/20 bg-blue-950/30';
  } else if (flareClass.startsWith('C')) {
    color = 'text-sky-300 border-sky-500/20 bg-sky-950/30';
  } else if (flareClass.startsWith('M')) {
    color = 'text-[#FF8A32] border-[#FF8A32]/35 bg-orange-950/40 font-bold';
  } else if (flareClass.startsWith('X')) {
    color = 'text-rose-300 border-rose-500/40 bg-rose-950/50 font-extrabold animate-pulse';
  }

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-mono border ${color} ${className}`}
    >
      {flareClass}
    </span>
  );
};
