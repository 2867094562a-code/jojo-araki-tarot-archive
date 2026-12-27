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
          }}
        >
          <div style={{ animation: 'oraPop 0.55s ease-out forwards' }}>
            <svg aria-hidden="true" className="absolute left-1/2 top-1/2 w-[175%] -translate-x-1/2 -translate-y-1/2" viewBox="0 0 240 138">
              <path d="M4 35 77 51 43 14 98 39 110 1 134 38 213 6 176 48 238 43 181 73 223 105 158 91 174 133 127 103 91 135 84 97 3 123 56 77Z" fill="#7720CE" stroke="#190D2C" strokeWidth="4"/>
              <path d="M22 47 98 64 72 38 111 54 114 20 129 55 185 30 156 61 211 54 158 76 184 90 149 81 155 106 126 86 98 116 95 87 31 109 75 75Z" fill="#FFD759"/>
            </svg>
            <div className="katakana-glyph relative whitespace-nowrap text-3xl sm:text-5xl text-[#FAEEFF]">
              {b.text}
            </div>
          </div>
        </div>
      ))}

      {/* Live Combo Counter */}
      {combo > 0 && (
        <div className="pointer-events-auto fixed top-[max(1rem,env(safe-area-inset-top))] right-4 flex items-center gap-3 border-4 border-black bg-[#6E1DFF] px-3 sm:px-5 py-2.5 text-white shadow-[6px_6px_0_#000]">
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
            className="border-2 border-black bg-[#FFD23F] p-2.5 text-black hover:bg-white"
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
              <svg viewBox="0 0 110 74" className="h-10 w-14 sm:h-16 sm:w-24 shrink-0">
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
                  白金之星 · 连击达成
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
          0% { opacity: 0; transform: scale(0.45) rotate(-14deg); }
          25% { opacity: 1; transform: scale(1.18) rotate(5deg); }
          100% { opacity: 0; transform: translateY(-25%) scale(1.42) rotate(-6deg); }
        }
      `}</style>
    </div>
  );
};
