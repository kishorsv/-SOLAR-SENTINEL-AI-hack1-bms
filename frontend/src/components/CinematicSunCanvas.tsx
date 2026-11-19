import React, { useEffect, useRef } from 'react';

interface CinematicSunCanvasProps {
  className?: string;
  flareIntensity?: 'C' | 'M' | 'X';
  interactive?: boolean;
}

export const CinematicSunCanvas: React.FC<CinematicSunCanvasProps> = ({
  className = '',
  flareIntensity = 'M',
  interactive = true,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || 700);
    let height = (canvas.height = canvas.parentElement?.clientHeight || 700);

    const handleResize = () => {
      if (!canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.clientWidth;
      height = canvas.height = canvas.parentElement.clientHeight;
    };
    window.addEventListener('resize', handleResize);

    // Mouse tracking for subtle parallax
    let mouseX = width / 2;
    let mouseY = height / 2;
    let targetMouseX = mouseX;
    let targetMouseY = mouseY;

    const handleMouseMove = (e: MouseEvent) => {
      if (!interactive) return;
      const rect = canvas.getBoundingClientRect();
      targetMouseX = e.clientX - rect.left;
      targetMouseY = e.clientY - rect.top;
    };
    window.addEventListener('mousemove', handleMouseMove);

    // Starfield particles
    const stars: Array<{ x: number; y: number; r: number; alpha: number; speed: number }> = [];
    for (let i = 0; i < 90; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.5 + 0.4,
        alpha: Math.random() * 0.7 + 0.2,
        speed: Math.random() * 0.15 + 0.05,
      });
    }

    // Coronal prominence filaments
    const numProminences = flareIntensity === 'X' ? 16 : flareIntensity === 'M' ? 10 : 6;
    const prominences: Array<{ angle: number; length: number; speed: number; width: number }> = [];
    for (let i = 0; i < numProminences; i++) {
      prominences.push({
        angle: (i * (2 * Math.PI)) / numProminences + Math.random() * 0.2,
        length: Math.random() * 45 + 30,
        speed: (Math.random() * 0.002 + 0.001) * (i % 2 === 0 ? 1 : -1),
        width: Math.random() * 0.12 + 0.05,
      });
    }

    let time = 0;

    const render = () => {
      time += 0.012;

      // Smooth mouse follow
      mouseX += (targetMouseX - mouseX) * 0.03;
      mouseY += (targetMouseY - mouseY) * 0.03;

      const offsetX = (mouseX - width / 2) * 0.04;
      const offsetY = (mouseY - height / 2) * 0.04;

      ctx.clearRect(0, 0, width, height);

      const centerX = width / 2 + offsetX;
      const centerY = height / 2 + offsetY;
      const radius = Math.min(width, height) * 0.32;

      // 1. Draw Starfield
      stars.forEach((s) => {
        s.y -= s.speed;
        if (s.y < 0) s.y = height;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(244, 247, 251, ${s.alpha * (0.8 + 0.2 * Math.sin(time * 2 + s.x))})`;
        ctx.fill();
      });

      // 2. Outer Coronal Atmospheric Glow
      const coronaGlow = ctx.createRadialGradient(
        centerX,
        centerY,
        radius * 0.8,
        centerX,
        centerY,
        radius * 2.3
      );
      const intensityAlpha = flareIntensity === 'X' ? 0.45 : flareIntensity === 'M' ? 0.32 : 0.22;
      coronaGlow.addColorStop(0, `rgba(255, 106, 39, ${intensityAlpha})`);
      coronaGlow.addColorStop(0.3, `rgba(255, 177, 74, ${intensityAlpha * 0.6})`);
      coronaGlow.addColorStop(0.65, `rgba(72, 216, 255, ${intensityAlpha * 0.25})`);
      coronaGlow.addColorStop(1, 'rgba(3, 4, 10, 0)');

      ctx.fillStyle = coronaGlow;
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius * 2.3, 0, Math.PI * 2);
      ctx.fill();

      // 3. Concentric Orbital Trajectory Rings with Technical Coordinates
      const ringRadii = [radius * 1.35, radius * 1.65, radius * 1.95];
      ringRadii.forEach((r, idx) => {
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(time * (0.04 * (idx % 2 === 0 ? 1 : -1)));

        // Dotted orbital path
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.strokeStyle = idx === 1 ? 'rgba(72, 216, 255, 0.25)' : 'rgba(255, 255, 255, 0.08)';
        ctx.lineWidth = 1;
        ctx.setLineDash(idx === 1 ? [4, 6] : [2, 8]);
        ctx.stroke();

        // Technical tick marks on middle ring
        if (idx === 1) {
          for (let deg = 0; deg < Math.PI * 2; deg += Math.PI / 8) {
            const x1 = Math.cos(deg) * (r - 4);
            const y1 = Math.sin(deg) * (r - 4);
            const x2 = Math.cos(deg) * (r + 4);
            const y2 = Math.sin(deg) * (r + 4);
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.strokeStyle = 'rgba(72, 216, 255, 0.4)';
            ctx.setLineDash([]);
            ctx.stroke();
          }
        }
        ctx.restore();
      });

      // 4. Moving Coronal Prominence Arcs
      prominences.forEach((p) => {
        p.angle += p.speed;
        const flareBoost = flareIntensity === 'X' ? 1.4 : flareIntensity === 'M' ? 1.15 : 0.9;
        const currentLength = p.length * flareBoost * (1 + 0.15 * Math.sin(time * 3 + p.angle));

        const startX = centerX + Math.cos(p.angle) * radius;
        const startY = centerY + Math.sin(p.angle) * radius;
        const midX = centerX + Math.cos(p.angle + p.width) * (radius + currentLength);
        const midY = centerY + Math.sin(p.angle + p.width) * (radius + currentLength);
        const endX = centerX + Math.cos(p.angle + p.width * 2) * radius;
        const endY = centerY + Math.sin(p.angle + p.width * 2) * radius;

        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.quadraticCurveTo(midX, midY, endX, endY);
        ctx.strokeStyle = flareIntensity === 'X' ? '#FF6A27' : '#FFB14A';
        ctx.lineWidth = flareIntensity === 'X' ? 3.5 : 2.0;
        ctx.shadowColor = '#FF6A27';
        ctx.shadowBlur = 12;
        ctx.stroke();
        ctx.shadowBlur = 0;
      });

      // 5. Solid Photosphere Sun Body with Limb Darkening
      const sunGradient = ctx.createRadialGradient(
        centerX - radius * 0.25,
        centerY - radius * 0.25,
        radius * 0.1,
        centerX,
        centerY,
        radius
      );
      sunGradient.addColorStop(0, '#FFFBEB'); // White-hot solar core
      sunGradient.addColorStop(0.35, '#FFB14A'); // Solar amber
      sunGradient.addColorStop(0.7, '#FF6A27'); // Solar orange
      sunGradient.addColorStop(0.92, '#C2410C'); // Chromosphere edge
      sunGradient.addColorStop(1, '#1E293B'); // Limb darkening edge

      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
      ctx.fillStyle = sunGradient;
      ctx.fill();

      // 6. Granulated Solar Surface Magnetic Active Regions
      ctx.save();
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
      ctx.clip();

      // Rotating plasma turbulence simulation
      for (let i = 0; i < 4; i++) {
        const plasmaAngle = time * 0.2 + i * 1.5;
        const px = centerX + Math.cos(plasmaAngle) * (radius * 0.45);
        const py = centerY + Math.sin(plasmaAngle * 0.8) * (radius * 0.4);

        const plasmaSpot = ctx.createRadialGradient(px, py, 2, px, py, radius * 0.35);
        plasmaSpot.addColorStop(0, 'rgba(255, 255, 255, 0.45)');
        plasmaSpot.addColorStop(0.4, 'rgba(255, 177, 74, 0.25)');
        plasmaSpot.addColorStop(1, 'rgba(255, 106, 39, 0)');

        ctx.fillStyle = plasmaSpot;
        ctx.beginPath();
        ctx.arc(px, py, radius * 0.35, 0, Math.PI * 2);
        ctx.fill();
      }

      // Active Region AR 3889 Sunspot Flare Footpoint
      const spotX = centerX + Math.cos(time * 0.15) * (radius * 0.3);
      const spotY = centerY + Math.sin(time * 0.15) * (radius * 0.25);
      const spotGlow = ctx.createRadialGradient(spotX, spotY, 1, spotX, spotY, 20);
      spotGlow.addColorStop(0, '#FFFFFF');
      spotGlow.addColorStop(0.3, '#FF6A27');
      spotGlow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = spotGlow;
      ctx.beginPath();
      ctx.arc(spotX, spotY, 20, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [flareIntensity, interactive]);

  return (
    <canvas
      ref={canvasRef}
      className={`w-full h-full pointer-events-none select-none ${className}`}
    />
  );
};
