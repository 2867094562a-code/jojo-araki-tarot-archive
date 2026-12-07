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

    const drawAnkh = (x: number, y: number, s: number, alpha: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = '#FF5722';
      ctx.shadowColor = '#FFD23F';
      ctx.shadowBlur = 16;
      ctx.lineWidth = Math.max(3, s * 0.16);
      ctx.lineCap = 'round';
      // Top loop of Ankh
      ctx.beginPath();
      ctx.ellipse(0, -s * 0.42, s * 0.28, s * 0.36, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Vertical stem + crossbar
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.06);
      ctx.lineTo(0, s * 0.72);
      ctx.moveTo(-s * 0.42, s * 0.14);
      ctx.lineTo(s * 0.42, s * 0.14);
      ctx.stroke();
      // Bright yellow inner core
      ctx.strokeStyle = '#FFF3A8';
      ctx.lineWidth = Math.max(1.5, s * 0.07);
      ctx.stroke();
      ctx.restore();
    };

    let raf = 0;
    const loop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Rising fiery floor glow
      const g = ctx.createLinearGradient(0, canvas.height, 0, canvas.height - 260);
      g.addColorStop(0, 'rgba(255, 72, 0, 0.55)');
      g.addColorStop(0.55, 'rgba(255, 165, 0, 0.20)');
      g.addColorStop(1, 'rgba(255, 72, 0, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, canvas.height - 260, canvas.width, 260);

      // Spawn new flames & Ankh crosses from bottom
      for (let k = 0; k < 4; k++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: canvas.height + 24,
          vy: -(4.2 + Math.random() * 5.8),
          vx: (Math.random() - 0.5) * 1.8,
          size: 16 + Math.random() * 28,
          life: 1,
          isAnkh: Math.random() < 0.34,
        });
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx + Math.sin(p.y * 0.025) * 0.9;
        p.y += p.vy;
        p.life -= 0.014;
        if (p.life <= 0 || p.y < -80) {
          particles.splice(i, 1);
          continue;
        }
        if (p.isAnkh) {
          drawAnkh(p.x, p.y, p.size, p.life);
        } else {
          ctx.save();
          ctx.globalAlpha = p.life * 0.85;
          const rg = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, p.size * 0.7);
          rg.addColorStop(0, '#FFF5A8');
          rg.addColorStop(0.45, '#FF6D00');
          rg.addColorStop(1, 'rgba(255, 30, 0, 0)');
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.7, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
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
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {/* Bold American-Comic Style "YES! I AM!" Stamp */}
      <div
        className="pointer-events-none fixed top-10 left-1/2 z-[94] -translate-x-1/2"
        style={{ animation: 'yesIAmStamp 0.42s cubic-bezier(0.2, 1.35, 0.3, 1) forwards' }}
      >
        <div className="rotate-[-6deg] border-[5px] border-black bg-[#FF3D00] px-8 py-4 shadow-[10px_10px_0_#000] halftone-card">
          <div className="text-center text-xs font-black tracking-[0.28em] text-[#FFD23F]">
            MAGICIAN&apos;S RED · CROSSFIRE HURRICANE
          </div>
          <div className="araki-title text-center text-5xl sm:text-7xl italic text-[#FFD23F]">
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
        className="pointer-events-auto manga-btn fixed right-6 bottom-6 z-[95] inline-flex items-center gap-1.5 bg-[#FFD23F] px-4 py-2 text-sm font-black text-black"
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
