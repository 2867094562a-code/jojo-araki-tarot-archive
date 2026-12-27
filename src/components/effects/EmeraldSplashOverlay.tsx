import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

interface EmeraldSplashOverlayProps {
  active: boolean;
  reroBursts: { id: number; x: number; y: number }[];
  onClose: () => void;
}

export const EmeraldSplashOverlay: React.FC<EmeraldSplashOverlayProps> = ({
  active,
  reroBursts,
  onClose,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    interface Gem {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      rot: number;
      alpha: number;
    }

    const gems: Gem[] = [];
    const spawnVolley = () => {
      const ox = canvas.width * 0.2;
      const oy = canvas.height * 0.52;
      for (let i = 0; i < (canvas.width < 640 ? 8 : 14); i++) {
        const ang = -0.58 + Math.random() * 1.16;
        const spd = 0.011 + Math.random() * 0.014;
        const vx = Math.cos(ang) * spd * canvas.width;
        const vy = Math.sin(ang) * spd * canvas.height * 1.7;
        gems.push({
          x: ox + (Math.random() - 0.5) * 35,
          y: oy + (Math.random() - 0.5) * 45,
          vx,
          vy,
          size: (10 + Math.random() * 16) * Math.min(1, canvas.width / 700 + 0.2),
          rot: Math.atan2(vy, vx),
          alpha: 1,
        });
      }
    };

    let elapsed = 220;
    let previous = performance.now();
    let raf = 0;
    const draw = (now: number) => {
      const dt = Math.max(0, Math.min(50, now - previous));
      previous = now;
      elapsed += dt;
      if (elapsed >= 220) {
        spawnVolley();
        elapsed -= 220;
      }
      const step = dt * 0.06;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Faint green Hierophant 20-meter barrier web lines
      ctx.save();
      ctx.strokeStyle = 'rgba(0, 245, 155, 0.22)';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 7; i++) {
        ctx.beginPath();
        ctx.moveTo(0, (canvas.height / 6) * i);
        ctx.lineTo(canvas.width, canvas.height - (canvas.height / 6) * i);
        ctx.stroke();
      }
      ctx.restore();

      for (let i = gems.length - 1; i >= 0; i--) {
        const g = gems[i];
        g.x += g.vx * step;
        g.y += g.vy * step;
        g.alpha -= 0.011 * step;
        if (g.x > canvas.width + 60 || g.y < -60 || g.y > canvas.height + 60 || g.alpha <= 0) {
          gems.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.translate(g.x, g.y);
        ctx.rotate(g.rot);
        ctx.globalAlpha = g.alpha;

        // Glowing trail
        ctx.strokeStyle = 'rgba(130, 255, 200, 0.55)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-g.size * 2.5, 0);
        ctx.lineTo(0, 0);
        ctx.stroke();

        // Faceted Geometric Emerald Crystal
        ctx.fillStyle = '#00F59B';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(g.size * 1.4, 0);
        ctx.lineTo(0, -g.size * 0.58);
        ctx.lineTo(-g.size * 1.1, 0);
        ctx.lineTo(0, g.size * 0.58);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#058782';
        ctx.beginPath();
        ctx.moveTo(-g.size, 0);
        ctx.lineTo(0, g.size * 0.53);
        ctx.lineTo(g.size * 1.24, 0);
        ctx.fill();

        // White specular facet
        ctx.fillStyle = '#E8FFF6';
        ctx.beginPath();
        ctx.moveTo(g.size * 0.9, 0);
        ctx.lineTo(0, -g.size * 0.3);
        ctx.lineTo(-g.size * 0.3, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      raf = window.requestAnimationFrame(draw);
    };
    raf = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [active]);

  if (!active && reroBursts.length === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[90] overflow-hidden">
      {active && <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />}

      {active && (
        <div className="pointer-events-auto fixed inset-x-3 bottom-[max(1rem,env(safe-area-inset-bottom))] sm:left-auto sm:right-6 z-[95] flex items-center justify-end gap-2">
          <div className="border-4 border-black bg-[#00F59B] px-4 py-2 text-sm font-black text-black shadow-[5px_5px_0_#000]">
            半径 20 米 · 绿宝石水花
          </div>
          <button
            type="button"
            onClick={onClose}
            className="manga-btn shrink-0 whitespace-nowrap min-h-11 inline-flex items-center gap-1 bg-[#FFD23F] px-3 py-2 text-sm font-black text-black"
          >
            <X className="h-4 w-4" />
            停止发射
          </button>
        </div>
      )}

      {/* Secret Cherry Click Rero-Rero Floating Comic Text */}
      {reroBursts.map((r) => (
        <div
          key={r.id}
          className="katakana-glyph absolute whitespace-nowrap text-2xl sm:text-4xl text-[#FF3879]"
          style={{
            left: `clamp(min(45vw, 175px), ${r.x}%, 100% - min(45vw, 175px))`,
            top: `${r.y}%`,
            animation: 'reroFloat 0.95s ease-out forwards',
          }}
        >
          レロレロレロ!! 🍒
        </div>
      ))}

      <style>{`
        @keyframes reroFloat {
          0% { opacity: 0; transform: translate(-50%, 0) scale(0.6) rotate(-8deg); }
          25% { opacity: 1; transform: translate(-50%, -26px) scale(1.15) rotate(6deg); }
          100% { opacity: 0; transform: translate(-50%, -88px) scale(1.25) rotate(-5deg); }
        }
      `}</style>
    </div>
  );
};
