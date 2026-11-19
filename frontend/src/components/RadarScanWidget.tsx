import React, { useEffect, useRef, useState } from 'react';

interface Blip {
  id: string;
  name: string;
  angle: number; // in radians
  distance: number; // 0 to 1 normalized
  type: 'FLR' | 'CME' | 'SW' | 'SAT';
  intensity: 'NOMINAL' | 'ELEVATED' | 'CRITICAL';
  info: string;
}

export const RadarScanWidget: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [selectedBlip, setSelectedBlip] = useState<Blip | null>(null);

  const blips: Blip[] = [
    { id: '1', name: 'AR 3889 (Active Region)', angle: 0.8, distance: 0.35, type: 'FLR', intensity: 'CRITICAL', info: 'Beta-Gamma-Delta shear, M-flare threat' },
    { id: '2', name: 'CME Halo Shockfront', angle: 2.1, distance: 0.65, type: 'CME', intensity: 'ELEVATED', info: 'Speed: 740 km/s, arrival in 18h' },
    { id: '3', name: 'DSCOVR Magnetopause', angle: 3.6, distance: 0.82, type: 'SW', intensity: 'NOMINAL', info: 'IMF Bz: -4.2 nT, Solar Wind: 420 km/s' },
    { id: '4', name: 'GOES-16 GEO Sensor', angle: 4.8, distance: 0.22, type: 'SAT', intensity: 'NOMINAL', info: 'XRS-B Photometer 0.1-0.8 nm operational' },
    { id: '5', name: 'AR 3892 Minor Plage', angle: 5.7, distance: 0.48, type: 'FLR', intensity: 'NOMINAL', info: 'C-class background emission' },
  ];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let angle = 0;

    const render = () => {
      const w = (canvas.width = canvas.parentElement?.clientWidth || 220);
      const h = (canvas.height = canvas.parentElement?.clientHeight || 220);
      const cx = w / 2;
      const cy = h / 2;
      const r = Math.min(w, h) / 2 - 12;

      ctx.clearRect(0, 0, w, h);

      // Dark scope background
      const scopeGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      scopeGrad.addColorStop(0, 'rgba(7, 18, 30, 0.95)');
      scopeGrad.addColorStop(0.85, 'rgba(4, 11, 20, 0.98)');
      scopeGrad.addColorStop(1, 'rgba(3, 7, 15, 1)');
      ctx.fillStyle = scopeGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      // Concentric Range Rings
      const ringSteps = [0.25, 0.5, 0.75, 1.0];
      ringSteps.forEach((step, idx) => {
        ctx.beginPath();
        ctx.arc(cx, cy, r * step, 0, Math.PI * 2);
        ctx.strokeStyle = idx === 3 ? 'rgba(72, 216, 255, 0.4)' : 'rgba(72, 216, 255, 0.15)';
        ctx.lineWidth = idx === 3 ? 1.5 : 1;
        ctx.setLineDash(idx === 3 ? [] : [2, 4]);
        ctx.stroke();
      });
      ctx.setLineDash([]);

      // Crosshairs
      ctx.beginPath();
      ctx.moveTo(cx - r, cy);
      ctx.lineTo(cx + r, cy);
      ctx.moveTo(cx, cy - r);
      ctx.lineTo(cx, cy + r);
      ctx.strokeStyle = 'rgba(72, 216, 255, 0.12)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Degree tick marks on outer rim
      for (let d = 0; d < Math.PI * 2; d += Math.PI / 12) {
        const x1 = cx + Math.cos(d) * (r - 4);
        const y1 = cy + Math.sin(d) * (r - 4);
        const x2 = cx + Math.cos(d) * r;
        const y2 = cy + Math.sin(d) * r;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = 'rgba(72, 216, 255, 0.35)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Rotating Sweep Beam
      angle += 0.035;
      if (angle >= Math.PI * 2) angle -= Math.PI * 2;

      const sweepGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      sweepGrad.addColorStop(0, 'rgba(72, 216, 255, 0.3)');
      sweepGrad.addColorStop(1, 'rgba(72, 216, 255, 0.05)');

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, angle - 0.45, angle);
      ctx.closePath();
      ctx.fillStyle = sweepGrad;
      ctx.fill();

      // Leading beam edge line
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r);
      ctx.strokeStyle = 'rgba(72, 216, 255, 0.9)';
      ctx.lineWidth = 1.5;
      ctx.shadowColor = '#48D8FF';
      ctx.shadowBlur = 8;
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.restore();

      // Draw Blips with phosphor afterglow
      blips.forEach((b) => {
        const bx = cx + Math.cos(b.angle) * (r * b.distance);
        const by = cy + Math.sin(b.angle) * (r * b.distance);

        // Calculate angular difference to current sweep beam
        let diff = (angle - b.angle) % (Math.PI * 2);
        if (diff < 0) diff += Math.PI * 2;

        // Phosphor decay: bright when sweep passes, decays over 1 cycle
        const decay = Math.max(0, 1 - diff / (Math.PI * 1.5));
        const alpha = 0.3 + decay * 0.7;

        ctx.save();
        ctx.beginPath();
        ctx.arc(bx, by, b.intensity === 'CRITICAL' ? 3.5 : 2.5, 0, Math.PI * 2);
        ctx.fillStyle =
          b.intensity === 'CRITICAL'
            ? `rgba(255, 106, 39, ${alpha})`
            : b.intensity === 'ELEVATED'
            ? `rgba(255, 177, 74, ${alpha})`
            : `rgba(72, 216, 255, ${alpha})`;
        ctx.fill();

        // Expanding echo ping when beam freshly passes
        if (diff < 0.35) {
          ctx.beginPath();
          ctx.arc(bx, by, 8 * (1 - diff / 0.35), 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(72, 216, 255, ${0.8 * (1 - diff / 0.35)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
        ctx.restore();
      });

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <div className="relative flex flex-col items-center justify-center">
      <div className="relative w-40 h-40 sm:w-44 sm:h-44">
        <canvas ref={canvasRef} className="w-full h-full rounded-full" />
      </div>

      {/* Selected Blip info or default status */}
      <div className="mt-2 text-center text-[10px] font-mono text-[#95A3B8]">
        <div className="flex items-center justify-center gap-1.5 text-emerald-400 font-bold">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span>5 TARGETS ACQUIRED</span>
        </div>
        <span className="text-[9px] text-[#64748B]">SWEEP RATE: 3.2 RPM • L1/GEO COVERAGE</span>
      </div>
    </div>
  );
};
