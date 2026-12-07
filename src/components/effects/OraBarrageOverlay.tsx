import React from 'react';
import { X } from 'lucide-react';

export interface OraBurst {
  id: number;
  x: number;
  y: number;
  text: string;
  angle: number;
  scale: number;
}

interface OraBarrageOverlayProps {
  bursts: OraBurst[];
  combo: number;
  showYareYare: boolean;
  onReset: () => void;
}

export const OraBarrageOverlay: React.FC<OraBarrageOverlayProps> = ({
  bursts,
  combo,
  showYareYare,
  onReset,
}) => {
  if (bursts.length === 0 && !showYareYare && combo === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[90] overflow-hidden">
      {/* Purple Star Platinum Punch Afterimages & Comic ORA Text */}
      {bursts.map((b) => (
        <div
          key={b.id}
          className="absolute"
          style={{
            left: `${b.x}%`,
            top: `${b.y}%`,
            transform: `translate(-50%, -50%) rotate(${b.angle}deg) scale(${b.scale})`,
            animation: 'oraPop 0.55s ease-out forwards',
          }}
        >
          {/* Violet Fist Impact Ring */}
          <div className="absolute -inset-6 rounded-full border-4 border-[#B84DFF] bg-[#9B4DFF]/25 blur-[1px]" />
          <div className="katakana-glyph relative whitespace-nowrap text-3xl sm:text-5xl text-[#E0AAFF]">
            {b.text}
          </div>
        </div>
      ))}

      {/* Live Combo Counter */}
      {combo > 0 && (
        <div className="pointer-events-auto fixed top-6 right-6 flex items-center gap-3 border-4 border-black bg-[#6E1DFF] px-5 py-2.5 text-white shadow-[6px_6px_0_#000]">
          <div>
            <div className="text-[11px] font-black tracking-widest text-[#FFD23F]">
              STAR PLATINUM BARRAGE
            </div>
            <div className="text-2xl font-black italic">
              {combo} <span className="text-base">连打 ORA!</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onReset}
            className="border-2 border-black bg-[#FFD23F] p-1.5 text-black hover:bg-white"
            title="重置连击"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Milestone Hat-Tip Special Banner: Yare Yare Daze! */}
      {showYareYare && (
        <div className="pointer-events-auto fixed inset-x-4 bottom-8 z-[95] mx-auto max-w-2xl border-4 border-black bg-[#120726] p-5 shadow-[10px_10px_0_#000]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              {/* Minimal Stylized Jotaro Hat Brim Pull Icon */}
              <svg viewBox="0 0 110 74" className="h-16 w-24 shrink-0">
                <path
                  d="M12 42 L24 14 L84 14 L96 42 Z"
                  fill="#191628"
                  stroke="#000"
                  strokeWidth="4"
                />
                <path d="M8 42 Q55 34 102 48 L92 56 Q52 46 14 54 Z" fill="#0B0914" stroke="#000" strokeWidth="4" />
                <polygon points="34,26 42,20 42,32" fill="#FFD23F" stroke="#000" strokeWidth="2" />
                <circle cx="62" cy="26" r="6" fill="#FFD23F" stroke="#000" strokeWidth="2" />
              </svg>
              <div>
                <div className="text-xs font-black tracking-widest text-[#00F59B]">
                  连击达成 · 拉帽檐特写
                </div>
                <div className="araki-title text-3xl sm:text-4xl italic text-[#FFD23F]">
                  やれやれだぜ
                </div>
                <div className="mt-0.5 text-sm font-black text-purple-100">
                  「真是够了……欠下的账，已经全部还清了。」
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onReset}
              className="manga-btn bg-[#FFD23F] px-4 py-2 text-xs font-black text-black"
            >
              收拳复位
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes oraPop {
          0% { opacity: 0; transform: translate(-50%, -50%) scale(0.45) rotate(-14deg); }
          25% { opacity: 1; transform: translate(-50%, -50%) scale(1.18) rotate(5deg); }
          100% { opacity: 0; transform: translate(-50%, -75%) scale(1.42) rotate(-6deg); }
        }
      `}</style>
    </div>
  );
};
