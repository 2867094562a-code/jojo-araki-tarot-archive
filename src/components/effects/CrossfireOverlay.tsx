import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

interface CrossfireOverlayProps {
  active: boolean;
  onClose: () => void;
}

export const CrossfireOverlay: React.FC<CrossfireOverlayProps> = ({ active, onClose }) => {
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

    interface AnkhFlame {
      x: number;
      y: number;
      vy: number;
      vx: number;
      size: number;
      life: number;
      isAnkh: boolean;
    }

    const particles: AnkhFlame[] = [];

    // Rasterize both glows once per activation, not once per particle per frame.
    const sprite = (ankh: boolean) => {
      const tile = document.createElement('canvas');
      tile.width = tile.height = 128;
      const ink = tile.getContext('2d');
      if (!ink) return tile;
      ink.translate(64, 64);
      const glow = ink.createRadialGradient(0, 0, 0, 0, 0, 64);
      glow.addColorStop(0, ankh ? '#FF910044' : '#FFF8BE');
      glow.addColorStop(0.46, ankh ? '#FF450044' : '#FF6800');
      glow.addColorStop(1, '#FF220000');
      ink.fillStyle = glow;
      ink.fillRect(-64, -64, 128, 128);
      if (ankh) {
        const symbol = new Path2D('M0 0 C-46 -57 46 -57 0 0 M-23 1 H23 M0 -2 V44');
        ink.lineCap = 'round';
        ink.shadowBlur = 11;
        ink.shadowColor = '#FF2900';
        ink.strokeStyle = '#FF5000';
        ink.lineWidth = 13;
        ink.stroke(symbol);
        ink.shadowBlur = 0;
        ink.strokeStyle = '#FFEE62';
        ink.lineWidth = 7;
        ink.stroke(symbol);
        ink.strokeStyle = '#FFFFEA';
        ink.lineWidth = 3;
        ink.stroke(symbol);
      }
      return tile;
    };
    const cross = sprite(true);
    const flame = sprite(false);
    let previous = performance.now();
    let emission = 0;
    let raf = 0;
    const loop = (now: number) => {
      const step = Math.max(0, Math.min(3, (now - previous) * 0.06));
      previous = now;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      emission += step * Math.min(4, canvas.width / 300);
      while (emission >= 1) {
        emission--;
        const isAnkh = Math.random() < 0.14;
        particles.push({
          x: Math.random() * canvas.width,
          y: canvas.height + 24,
          vy: -(4.2 + Math.random() * 5.8),
          vx: (Math.random() - 0.5) * 1.8,
          size: isAnkh ? 38 + Math.random() * 38 : 8 + Math.random() * 19,
          life: 1,
          isAnkh,
        });
      }
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += (p.vx + Math.sin(p.y * 0.025) * 0.9) * step;
        p.y += p.vy * step;
        p.life -= (p.isAnkh ? 0.012 : 0.018) * step;
        if (p.life <= 0 || p.y < -80) {
          particles.splice(i, 1);
          continue;
        }
        const width = p.size * 2;
        const height = p.isAnkh ? width : width * 1.85;
        ctx.globalAlpha = p.life;
        ctx.drawImage(p.isAnkh ? cross : flame, p.x - width / 2, p.y - height / 2, width, height);
      }

      raf = window.requestAnimationFrame(loop);
    };
    raf = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [active]);

  if (!active) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[90] overflow-hidden">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full bg-[linear-gradient(to_top,#FF480099,transparent_35%)]" />

      {/* Bold American-Comic Style "YES! I AM!" Stamp */}
      <div
        className="pointer-events-none fixed top-10 left-1/2 z-[94] w-[min(84vw,28rem)]"
        style={{ animation: 'yesIAmStamp 0.42s cubic-bezier(0.2, 1.35, 0.3, 1) forwards' }}
      >
        <div className="border-[5px] border-black bg-[#FF3D00] px-3 sm:px-8 py-4 shadow-[10px_10px_0_#000] halftone-card">
          <div className="text-center text-xs font-black tracking-[0.28em] text-[#FFD23F]">
            MAGICIAN&apos;S RED · CROSSFIRE HURRICANE
          </div>
          <div className="araki-title text-center text-[min(10vw,4.5rem)] italic text-[#FFD23F]">
            YES! I AM!!
          </div>
          <div className="mt-1 text-center text-sm font-black text-white">
            「没错！正是我阿布德尔！！」
          </div>
        </div>
      </div>

      {/* Close Button */}
      <button
        type="button"
        onClick={onClose}
        className="pointer-events-auto manga-btn fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] min-h-11 z-[95] inline-flex items-center gap-1.5 bg-[#FFD23F] px-4 py-2 text-sm font-black text-black"
      >
        <X className="h-4 w-4" />
        熄灭十字烈焰
      </button>

      <style>{`
        @keyframes yesIAmStamp {
          0% { opacity: 0; transform: translate(-50%, -40px) scale(2.1) rotate(-14deg); }
          100% { opacity: 1; transform: translate(-50%, 0) scale(1) rotate(-6deg); }
        }
      `}</style>
    </div>
  );
};
