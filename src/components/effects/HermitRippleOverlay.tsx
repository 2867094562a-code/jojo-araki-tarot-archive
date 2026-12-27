import React, { useEffect, useRef, useState } from 'react';
import { Camera, X } from 'lucide-react';
import { jojoSound } from '../../utils/jojoSoundEngine';

interface HermitRippleOverlayProps {
  active: boolean;
  onClose: () => void;
}

export const HermitRippleOverlay: React.FC<HermitRippleOverlayProps> = ({ active, onClose }) =>
  active ? <SpiritPhoto onClose={onClose} /> : null;

function SpiritPhoto({ onClose }: Pick<HermitRippleOverlayProps, 'onClose'>) {
  const [flash, setFlash] = useState(true);
  const [photoReady, setPhotoReady] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const sound = window.requestAnimationFrame(() => jojoSound.playCameraFlash());
    const t1 = window.setTimeout(() => setFlash(false), 260);
    const t2 = window.setTimeout(() => setPhotoReady(true), 360);
    return () => {
      window.cancelAnimationFrame(sound);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  useEffect(() => {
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

    const sparks: { x: number; y: number; vx: number; vy: number; life: number; r: number }[] = [];
    const trail: { x: number; y: number; life: number }[] = [];

    let raf = 0;
    let previous = 0;
    const onMove = (e: PointerEvent) => {
      if (!raf) {
        previous = performance.now();
        raf = window.requestAnimationFrame(loop);
      }
      if (sparks.length > 96) sparks.splice(0, 3);
      trail.push({ x: e.clientX, y: e.clientY, life: 1 });
      if (trail.length > 26) trail.shift();
      for (let i = 0; i < 3; i++) {
        sparks.push({
          x: e.clientX + (Math.random() - 0.5) * 14,
          y: e.clientY + (Math.random() - 0.5) * 14,
          vx: (Math.random() - 0.5) * 3.8,
          vy: (Math.random() - 0.5) * 3.8,
          life: 1,
          r: 2 + Math.random() * 2.5,
        });
      }
    };
    const loop = (now: number) => {
      const step = Math.max(0, Math.min(3, (now - previous) * 0.06));
      previous = now;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (trail.length) {
        ctx.save();
        ctx.strokeStyle = '#FFD23F';
        ctx.shadowColor = '#FFD23F';
        ctx.shadowBlur = 14;
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let i = 0; i < trail.length; i++) {
          const pt = trail[i];
          const jx = pt.x + (Math.random() - 0.5) * 10;
          const jy = pt.y + (Math.random() - 0.5) * 10;
          if (i === 0) ctx.moveTo(jx, jy);
          else ctx.lineTo(jx, jy);
          pt.life -= 0.055 * step;
        }
        ctx.stroke();
        ctx.restore();
      }
      while (trail.length > 0 && trail[0].life <= 0) trail.shift();

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx * step;
        s.y += s.vy * step;
        s.life -= 0.05 * step;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.fillStyle = `rgba(255, 224, 90, ${s.life.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * s.life, 0, Math.PI * 2);
        ctx.fill();
      }

      raf = trail.length || sparks.length ? window.requestAnimationFrame(loop) : 0;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onMove, { passive: true });

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onMove);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-[90] overflow-hidden">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      {flash && <div className="fixed inset-0 z-[98] bg-white opacity-80 motion-reduce:hidden transition-opacity duration-200" />}

      {/* Thorny Violet Hermit Purple Vines along all 4 screen borders */}
      <svg viewBox="0 0 1440 900" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        <defs>
          <filter id="hermit_glow">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {[
          'M0,35 C180,90 320,10 520,58 C740,105 940,15 1180,62 C1310,85 1390,30 1440,55',
          'M0,865 C220,810 410,890 660,842 C890,798 1120,885 1440,835',
          'M28,0 C75,180 12,350 62,540 C95,680 22,790 48,900',
          'M1412,0 C1365,210 1425,400 1378,610 C1345,740 1418,820 1395,900',
        ].map((d, i) => (
          <g key={i} filter="url(#hermit_glow)">
            <path d={d} fill="none" stroke="#000" strokeWidth="12" strokeLinecap="round" strokeDasharray="1900" style={{ animation: 'vineDraw 0.85s ease-out forwards' }} />
            <path d={d} fill="none" stroke="#C752FF" strokeWidth="6.5" strokeLinecap="round" strokeDasharray="1900" style={{ animation: 'vineDraw 0.85s ease-out forwards' }} />
            <path d={d} fill="none" stroke="#FFD23F" strokeWidth="1.8" strokeDasharray="14 26" style={{ animation: 'vineDraw 0.95s ease-out forwards' }} />
          </g>
        ))}
      </svg>

      {/* Developed Polaroid Spirit Photo featuring REAL HD Anime DIO Still! */}
      {photoReady && (
        <div
          className="pointer-events-auto fixed bottom-24 sm:bottom-6 left-4 z-[95] w-68 max-w-[80vw] border-4 border-black bg-[#F7F3E8] p-3 pb-4 text-black shadow-[8px_8px_0_#000]"
          style={{ animation: 'polaroidDevelop 0.65s ease-out forwards' }}
        >
          <div className="relative h-[min(22dvh,11rem)] w-full overflow-hidden border-[3px] border-black bg-[#0D051B]">
            <img
              src="./stills/dio_p3_1.webp"
              alt="DIO Spirit Photo"
              className="h-full w-full object-cover"
              style={{ filter: 'contrast(1.35) saturate(0.7) hue-rotate(245deg) brightness(0.82)' }}
            />
            <div className="halftone-card pointer-events-none absolute inset-0 opacity-65" />
            <div className="absolute right-1.5 bottom-1.5 border border-black bg-[#FFD23F] px-1.5 py-0.5 text-[10px] font-black text-black">
              CAIRO · 念写显影
            </div>
          </div>

          <div className="mt-2.5 flex items-center justify-between">
            <div>
              <div className="text-base font-black tracking-tight text-black">OH MY GOD!!</div>
              <div className="text-[11px] font-bold text-zinc-700">紫色隐者 · 念写 DIO</div>
            </div>
            <Camera className="h-5 w-5 text-[#9333EA]" />
          </div>
          <div className="mt-2 border-t border-black/20 pt-1.5 text-[10px] font-bold text-purple-900">
            移动指尖或鼠标，唤出黄金波纹
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={onClose}
        className="pointer-events-auto manga-btn fixed right-6 bottom-6 z-[96] inline-flex items-center gap-1.5 bg-[#D678FF] px-4 py-2 text-sm font-black text-black"
      >
        <X className="h-4 w-4" />
        收起紫色隐者
      </button>

      <style>{`
        @keyframes vineDraw { 0% { stroke-dashoffset: 1900; } 100% { stroke-dashoffset: 0; } }
        @keyframes polaroidDevelop {
          0% { opacity: 0; filter: brightness(2.5) contrast(0.3); transform: translateY(24px) rotate(-8deg); }
          100% { opacity: 1; filter: brightness(1) contrast(1); transform: translateY(0) rotate(-3deg); }
        }
      `}</style>
    </div>
  );
}
