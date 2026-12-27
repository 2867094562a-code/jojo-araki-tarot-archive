import { CasterTag } from '../morioh/CasterTag'
import './Stardust.css'
import { GlassStrike } from './OraBarrageOverlay'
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
      <div className="sd-field fire"/>
      <div className="sd-streak" aria-hidden="true">
        {[0,1,2].map(i=><svg key={i} className="sd-weapon" style={{animationDelay:i*.72+'s',rotate:[-12,17,-5][i]+'deg'}} viewBox="-500 -500 1000 1000">
          {Array.from({length:18},(_,j)=><g key={j} transform={`rotate(${20*j+i*19}) scale(${.77+.31*Math.sin(j*4+i)})`}>
            <path d="M-40 -179Q-121 -269 -56 -379Q-57 -291 12 -277Q-17 -401 64 -453Q21 -354 83 -296Q105 -206 -40 -179Z" fill="#f33712" stroke="#5a1534" strokeWidth="6"/>
            <path d="M-34 -185Q-64 -210 -73 -296Q-41 -236 36 -246L47 -317Q101 -175 -34 -185Z" fill="#ffab23"/>
            <path d="M-12 -162L-44 -250L20 -222L45 -248L18 -181Z" fill="#fff9ad"/>
          </g>)}
          <circle r="232" fill="#ff6415"/><circle r="197" fill="#981326"/>
          {[117,98,65,31].map((w,j)=><path key={w} d="M0 -12C-293 -349 293 -349 0 -12M-165 0H165M0 -23V288" fill="none" stroke={['#3e0c29','#ff2a00','#ffb600','#fffdd9'][j]} strokeWidth={w} strokeLinejoin="round"/>)}
        </svg>)}
        <GlassStrike color="#ffe189" repeat delay={.16}/>
      </div>
      <CasterTag id="avdol"/>
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full bg-[linear-gradient(to_top,#FF480099,transparent_35%)]" />

      {/* Bold American-Comic Style "YES! I AM!" Stamp */}
      <div
        className="pointer-events-none fixed top-5 left-[74%] z-[94] w-[min(42vw,21rem)]"
        style={{ animation: 'yesIAmStamp 0.42s cubic-bezier(0.2, 1.35, 0.3, 1) forwards' }}
      >
        <div className="border-[5px] border-black bg-[#FF3D00] px-1 sm:px-3 py-1.5 shadow-[10px_10px_0_#000] halftone-card">
          <div className="hidden md:block text-center text-[10px] font-black tracking-[0.28em] text-[#FFD23F]">
            MAGICIAN&apos;S RED · CROSSFIRE HURRICANE
          </div>
          <div className="araki-title text-center text-[min(6vw,3.4rem)] italic text-[#FFD23F]">
            YES! I AM!!
          </div>
          <div className="mt-1 hidden md:block text-center text-sm font-black text-white">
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
