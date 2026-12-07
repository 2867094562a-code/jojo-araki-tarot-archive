import React, { useEffect, useRef } from 'react';

interface SandFoolOverlayProps {
  active: boolean;
  onComplete: () => void;
}

/**
 * Iggy — The Fool Sand Scatter & Reform Transition!
 * Launches a dramatic swirling desert sand particle storm over the portrait stage
 * that dissolves and reforms Iggy / The Fool.
 */
export const SandFoolOverlay: React.FC<SandFoolOverlayProps> = ({ active, onComplete }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = (canvas.width = canvas.offsetWidth || 520);
    const h = (canvas.height = canvas.offsetHeight || 560);
    const cx = w * 0.5;
    const cy = h * 0.5;

    interface Grain {
      hx: number;
      hy: number;
      sx: number;
      sy: number;
      r: number;
      col: string;
    }

    const palette = ['#F5C451', '#E3A83B', '#FFE299', '#B87B22', '#FFF4CE', '#8F5B16'];
    const grains: Grain[] = [];
    for (let i = 0; i < 380; i++) {
      const ang = Math.random() * Math.PI * 2;
      const rad = Math.random() * Math.min(w, h) * 0.34;
      const hx = cx + Math.cos(ang) * rad * 0.72;
      const hy = cy + Math.sin(ang) * rad * 1.15;
      const driftAng = ang + (Math.random() - 0.5) * 1.2;
      const driftDist = 140 + Math.random() * 240;
      grains.push({
        hx,
        hy,
        sx: hx + Math.cos(driftAng) * driftDist,
        sy: hy + Math.sin(driftAng) * driftDist - 40,
        r: 2 + Math.random() * 4.5,
        col: palette[i % palette.length],
      });
    }

    const t0 = performance.now();
    const totalMs = 2100;
    let raf = 0;

    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / totalMs);
      ctx.clearRect(0, 0, w, h);

      // Scatter 0..0.48, swirl 0.48..0.58, reform 0.58..1.0
      const scatter =
        p < 0.48
          ? Math.sin((p / 0.48) * (Math.PI / 2))
          : p < 0.58
          ? 1
          : 1 - Math.sin(((p - 0.58) / 0.42) * (Math.PI / 2));

      const swirl = Math.sin(p * Math.PI * 3) * 26 * scatter;

      for (const g of grains) {
        const x = g.hx + (g.sx - g.hx) * scatter + swirl;
        const y = g.hy + (g.sy - g.hy) * scatter + Math.cos(p * Math.PI * 4 + g.hx * 0.05) * 14 * scatter;
        ctx.fillStyle = g.col;
        ctx.globalAlpha = 0.25 + 0.75 * Math.sin(p * Math.PI);
        ctx.fillRect(x, y, g.r, g.r);
      }
      ctx.globalAlpha = 1;

      if (p < 1) {
        raf = window.requestAnimationFrame(tick);
      } else {
        onComplete();
      }
    };

    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [active, onComplete]);

  if (!active) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
      <canvas ref={canvasRef} className="h-full w-full" />
      <div className="absolute top-3 left-1/2 -translate-x-1/2 border-2 border-black bg-[#F5C451] px-3 py-1 text-xs font-black text-black shadow-[3px_3px_0_#000]">
        ザザザッ · 愚者砂砾重组中！
      </div>
    </div>
  );
};
