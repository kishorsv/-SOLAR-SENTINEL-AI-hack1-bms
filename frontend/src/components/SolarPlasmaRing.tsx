import React, { useEffect, useRef } from 'react';

interface SolarPlasmaRingProps {
  className?: string;
}

export const SolarPlasmaRing: React.FC<SolarPlasmaRingProps> = ({ className = '' }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || 800);
    let height = (canvas.height = canvas.parentElement?.clientHeight || 800);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.parentElement?.clientWidth || 800;
      height = canvas.height = canvas.parentElement?.clientHeight || 800;
    };

    window.addEventListener('resize', handleResize);

    // Particle definition for solar plasma sparks and corona embers
    interface Particle {
      angle: number;
      radiusOffset: number;
      speed: number;
      size: number;
      alpha: number;
      color: string;
      radialDrift: number;
      life: number;
      maxLife: number;
    }

    const particles: Particle[] = [];
    const numParticles = 140;

    const colors = [
      '#FF4500', // Fiery orange-red
      '#FF8C00', // Amber
      '#FFD700', // Solar gold
      '#00BFFF', // Electric cyan
      '#1E90FF', // Deep electric blue
      '#9370DB', // Magnetic reconnection violet
      '#FFFFFF', // White hot
    ];

    for (let i = 0; i < numParticles; i++) {
      const angle = Math.random() * Math.PI * 2;
      // Top/Right are mostly orange/red, Bottom/Left are mostly cyan/blue
      let color = colors[Math.floor(Math.random() * colors.length)];
      if (angle < Math.PI * 0.9) {
        // Orange/red/gold quadrant
        color = ['#FF4500', '#FF8C00', '#FFA500', '#FFD700', '#FFFFFF'][Math.floor(Math.random() * 5)];
      } else {
        // Blue/cyan/violet quadrant
        color = ['#00E5FF', '#00BFFF', '#1E90FF', '#8A2BE2', '#FFFFFF'][Math.floor(Math.random() * 5)];
      }

      particles.push({
        angle,
        radiusOffset: (Math.random() - 0.5) * 45,
        speed: (Math.random() * 0.006 + 0.003) * (Math.random() > 0.5 ? 1 : -1),
        size: Math.random() * 2.5 + 0.8,
        alpha: Math.random() * 0.8 + 0.2,
        color,
        radialDrift: (Math.random() - 0.5) * 0.4,
        life: Math.random() * 100,
        maxLife: Math.random() * 80 + 80,
      });
    }

    let time = 0;

    const render = () => {
      time += 0.015;
      ctx.clearRect(0, 0, width, height);

      const centerX = width / 2;
      const centerY = height / 2;
      const baseRadius = Math.min(width, height) * 0.38;

      // 1. Draw Multi-Layered Plasma Rings with Perlin-like Trigonometric Noise
      ctx.save();
      ctx.globalCompositeOperation = 'screen';

      // Layer 1: Ambient Outer Glow
      const glowGrad = ctx.createRadialGradient(
        centerX,
        centerY,
        baseRadius * 0.75,
        centerX,
        centerY,
        baseRadius * 1.35
      );
      glowGrad.addColorStop(0, 'rgba(3, 7, 18, 0)');
      glowGrad.addColorStop(0.35, 'rgba(255, 69, 0, 0.08)');
      glowGrad.addColorStop(0.65, 'rgba(0, 191, 255, 0.08)');
      glowGrad.addColorStop(1, 'rgba(3, 7, 18, 0)');
      ctx.fillStyle = glowGrad;
      ctx.fillRect(0, 0, width, height);

      // Layer 2: Plasma Arc Ribbons
      const ribbons = 7;
      for (let r = 0; r < ribbons; r++) {
        const ribbonRadius = baseRadius + (r - ribbons / 2) * 6;
        ctx.beginPath();
        const steps = 180;

        for (let i = 0; i <= steps; i++) {
          const theta = (i / steps) * Math.PI * 2;
          // Turbulent magnetic flux perturbation
          const wave1 = Math.sin(theta * 6 + time * 2.2 + r) * 12;
          const wave2 = Math.cos(theta * 12 - time * 1.5 + r * 2) * 8;
          const wave3 = Math.sin(theta * 24 + time * 3) * 4;
          const currentR = ribbonRadius + wave1 + wave2 + wave3;

          const x = centerX + Math.cos(theta) * currentR;
          const y = centerY + Math.sin(theta) * currentR;

          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.closePath();

        // Dual-polarity Gradient (Orange/Amber at top-right -> Electric Blue/Cyan at bottom-left)
        const strokeGrad = ctx.createLinearGradient(
          centerX - baseRadius,
          centerY - baseRadius,
          centerX + baseRadius,
          centerY + baseRadius
        );
        strokeGrad.addColorStop(0, 'rgba(0, 229, 255, 0.85)'); // Cyan (top-left / bottom-left)
        strokeGrad.addColorStop(0.3, 'rgba(138, 43, 226, 0.7)'); // Violet transition
        strokeGrad.addColorStop(0.55, 'rgba(255, 69, 0, 0.95)'); // Fiery red
        strokeGrad.addColorStop(0.85, 'rgba(255, 140, 0, 0.95)'); // Molten orange
        strokeGrad.addColorStop(1, 'rgba(255, 215, 0, 0.9)'); // Gold highlight

        ctx.strokeStyle = strokeGrad;
        ctx.lineWidth = 1.8 + Math.sin(r + time) * 0.8;
        ctx.shadowColor = r % 2 === 0 ? '#FF4500' : '#00E5FF';
        ctx.shadowBlur = 18 + r * 2;
        ctx.stroke();
      }

      // 2. Render Corona Plasma Particles & Magnetic Sparks
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.angle += p.speed;
        p.life += 1;
        if (p.life > p.maxLife) {
          p.life = 0;
          p.radiusOffset = (Math.random() - 0.5) * 45;
        }

        const turbulentR =
          baseRadius +
          p.radiusOffset +
          Math.sin(p.angle * 8 + time * 2) * 10 +
          p.radialDrift * p.life;

        const px = centerX + Math.cos(p.angle) * turbulentR;
        const py = centerY + Math.sin(p.angle) * turbulentR;

        const currentAlpha =
          Math.sin((p.life / p.maxLife) * Math.PI) * p.alpha;

        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, currentAlpha);
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 10;
        ctx.fill();
      }

      ctx.restore();

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className={`relative flex items-center justify-center overflow-hidden pointer-events-none ${className}`}>
      {/* Underlying atmospheric radial lighting */}
      <div className="absolute w-[620px] h-[620px] rounded-full bg-gradient-to-tr from-cyan-500/15 via-orange-500/20 to-amber-500/15 blur-[100px] animate-prominence-pulse" />
      <canvas ref={canvasRef} className="relative z-10 w-full h-full" />
    </div>
  );
};
