import React, { useEffect, useRef } from 'react';

export const SatelliteWireframe: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let rot = 0;

    // 3D wireframe model of GOES-16 satellite (Cube bus, 2 solar panel wings, 1 parabolic dish, 1 magnetometer boom)
    const render = () => {
      const w = (canvas.width = canvas.parentElement?.clientWidth || 220);
      const h = (canvas.height = canvas.parentElement?.clientHeight || 140);
      const cx = w / 2;
      const cy = h / 2 + 5;

      ctx.clearRect(0, 0, w, h);
      rot += 0.015;

      // Projection helper: 3D point (x, y, z) -> 2D (px, py)
      const project = (x: number, y: number, z: number) => {
        // Rotate around Y axis
        const cosY = Math.cos(rot);
        const sinY = Math.sin(rot);
        const rx = x * cosY + z * sinY;
        const rz = -x * sinY + z * cosY;

        // Slight tilt around X axis (elevation 25 deg)
        const cosX = Math.cos(0.42);
        const sinX = Math.sin(0.42);
        const ry = y * cosX - rz * sinX;
        const finalZ = y * sinX + rz * cosX;

        const scale = 1.35;
        return {
          px: cx + rx * scale,
          py: cy + ry * scale,
          z: finalZ,
        };
      };

      // Draw line between 3D points
      const drawLine = (p1: [number, number, number], p2: [number, number, number], color = 'rgba(72, 216, 255, 0.7)', width = 1) => {
        const pt1 = project(...p1);
        const pt2 = project(...p2);
        ctx.beginPath();
        ctx.moveTo(pt1.px, pt1.py);
        ctx.lineTo(pt2.px, pt2.py);
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.stroke();
      };

      // 1. Central Satellite Bus (Cube [-18, 18])
      const s = 18;
      const cubeVertices: [number, number, number][] = [
        [-s, -s, -s], [s, -s, -s], [s, s, -s], [-s, s, -s], // Back face
        [-s, -s, s],  [s, -s, s],  [s, s, s],  [-s, s, s],  // Front face
      ];

      // Cube edges
      const edges = [
        [0, 1], [1, 2], [2, 3], [3, 0], // back
        [4, 5], [5, 6], [6, 7], [7, 4], // front
        [0, 4], [1, 5], [2, 6], [3, 7], // connectors
      ];

      edges.forEach(([i, j]) => {
        drawLine(cubeVertices[i], cubeVertices[j], 'rgba(72, 216, 255, 0.85)', 1.2);
      });

      // 2. Solar Panels (Left Wing [-s - 45 to -s])
      const pw = 45;
      const ph = 14;
      // Left wing
      drawLine([-s, 0, 0], [-s - pw, 0, 0], 'rgba(255, 177, 74, 0.9)', 1.5);
      drawLine([-s - 10, -ph, 0], [-s - pw, -ph, 0], 'rgba(255, 177, 74, 0.6)');
      drawLine([-s - 10, ph, 0], [-s - pw, ph, 0], 'rgba(255, 177, 74, 0.6)');
      drawLine([-s - 10, -ph, 0], [-s - 10, ph, 0], 'rgba(255, 177, 74, 0.6)');
      drawLine([-s - pw, -ph, 0], [-s - pw, ph, 0], 'rgba(255, 177, 74, 0.6)');
      // Panel grid divisions
      for (let gx = -s - 22; gx > -s - pw; gx -= 11) {
        drawLine([gx, -ph, 0], [gx, ph, 0], 'rgba(255, 177, 74, 0.4)');
      }

      // Right wing
      drawLine([s, 0, 0], [s + pw, 0, 0], 'rgba(255, 177, 74, 0.9)', 1.5);
      drawLine([s + 10, -ph, 0], [s + pw, -ph, 0], 'rgba(255, 177, 74, 0.6)');
      drawLine([s + 10, ph, 0], [s + pw, ph, 0], 'rgba(255, 177, 74, 0.6)');
      drawLine([s + 10, -ph, 0], [s + 10, ph, 0], 'rgba(255, 177, 74, 0.6)');
      drawLine([s + pw, -ph, 0], [s + pw, ph, 0], 'rgba(255, 177, 74, 0.6)');
      // Panel grid divisions
      for (let gx = s + 22; gx < s + pw; gx += 11) {
        drawLine([gx, -ph, 0], [gx, ph, 0], 'rgba(255, 177, 74, 0.4)');
      }

      // 3. Top Earth/Sun Sensing Telescope Gimbal
      drawLine([0, -s, 0], [0, -s - 12, 0], 'rgba(72, 216, 255, 0.9)', 1.5);
      // Small dish or aperture circle
      for (let a = 0; a < Math.PI * 2; a += Math.PI / 4) {
        const x1 = Math.cos(a) * 8;
        const z1 = Math.sin(a) * 8;
        const x2 = Math.cos(a + Math.PI / 4) * 8;
        const z2 = Math.sin(a + Math.PI / 4) * 8;
        drawLine([x1, -s - 12, z1], [x2, -s - 12, z2], 'rgba(72, 216, 255, 0.8)');
      }

      // 4. Magnetometer Boom
      drawLine([0, s, 0], [0, s + 22, -10], 'rgba(167, 139, 250, 0.8)', 1.2);
      drawLine([0, s + 22, -10], [5, s + 24, -10], 'rgba(167, 139, 250, 0.8)');

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <div className="relative w-full h-28 flex items-center justify-center">
      <canvas ref={canvasRef} className="w-full h-full" />
    </div>
  );
};
