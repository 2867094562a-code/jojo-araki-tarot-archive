import { CasterTag } from '../morioh/CasterTag'
import './Stardust.css'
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

/** A shared fracture, centered on the point of contact with the viewport. */
export function GlassStrike({color, repeat=false, delay=0}:{color:string; repeat?:boolean; delay?:number}) {
  const style:React.CSSProperties={color,animationDelay:delay+'s',animationIterationCount:repeat?'infinite':1,
    animationDuration:repeat?'2.2s':undefined}
  return <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
    <span className="sd-impact" style={style}>
      {Array.from({length:13},(_,i)=><i key={i} style={{rotate:i*27.7+'deg',scale:.65+.37*Math.abs(Math.sin(i*8))}}/>)}
    </span>
    <span className="sd-hit-ring" style={style}/>
  </div>
}

export function PlatinumFist({className}:{className:string}) {
  const id=React.useId()
  return <svg className={className} viewBox="-132 -115 264 230" aria-hidden="true" strokeLinejoin="round" stroke="#100e34">
    <defs><linearGradient id={id} x2=".24" y2="1">
      {['#fbffff','#7ceaff','#8c77dc','#4140a4','#261447'].map((color,i)=><stop key={color} offset={i*.25} stopColor={color}/>)}
    </linearGradient></defs>
    <path d="M-115 4L-98 -65L-37 -92L43 -88L101 -58L116 -8L82 60L32 87L-60 80L-106 56Z" fill="#181134" stroke="#66e4ff" strokeWidth="8"/>
    {[3,2,1,0].map(i=><g key={i} transform={`translate(${i*50-77} ${[-28,-40,-36,-24][i]}) rotate(${i*4-1}) scale(${[1,1.05,1,.86][i]})`}>
      <path d="M-27 -21L-13 -40L15 -44L29 -28L30 17L18 48L-12 51L-28 31Z" fill={`url(#${id})`} strokeWidth="6"/>
      <path d="M-21 -19L-10 -36L18 -34L-3 -26L-21 -5Z" stroke="none" fill="#d7fcff"/>
      <path d="M-22 11L-8 17L20 10M-16 27L3 33L17 26" strokeWidth="3" fill="none"/>
      <path d="M-14 -17L-2 -26L13 -22L19 -5L4 6L-12 1Z" fill="#ffc747" strokeWidth="3"/>
      <path d="M-11 -14L1 -23L11 -17L-4 -9Z" stroke="none" fill="#fff9be"/>
    </g>)}
    <path d="M-109 -17Q-125 25 -87 57L-41 84L20 81Q35 72 29 48L11 31L-30 34L-63 15L-81 -22Z" fill={`url(#${id})`} strokeWidth="6"/>
    <path d="M-94 -12L-79 -9L-63 21L-22 35L-49 40L-82 12Z M-75 -107L-70 -74L-42 -70L-70 -66L-75 -39L-80 -67L-110 -70L-81 -74Z" fill="#fffee9" stroke="none"/>
    <path d="M-48 30L-56 44L-54 63M-37 34L-41 47M-15 39L7 44L17 55" fill="none" strokeWidth="3"/>
  </svg>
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
      {bursts.length>0 && <div className="sd-field vines sd-ora"/>}
      {bursts.length>0 && <CasterTag id="jotaro"/>}
      {/* Purple Star Platinum Punch Afterimages & Comic ORA Text */}
      {bursts.slice(-5).map((b) => (
        <div
          key={b.id}
          className="absolute"
          style={{
            left: `${b.x}%`,
            top: `${b.y}%`,
            transform: `translate(-50%, -50%) rotate(${b.angle}deg) scale(${b.scale})`,
          }}
        >
          <div className="sd-streak"><GlassStrike color="#b0f9ff" /></div>
          <PlatinumFist className="sd-orafist"/>
          <div style={{ animation: 'oraPop 0.4s .14s ease-out both' }}>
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
            <div className="hidden sm:block text-[11px] font-black tracking-widest text-[#FFD23F]">
              STAR PLATINUM BARRAGE
            </div>
            <div className="text-base sm:text-2xl font-black italic">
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
        <div className="pointer-events-none fixed inset-x-4 bottom-8 z-[95] mx-auto max-w-2xl border-4 border-black bg-[#120726] p-3 sm:p-5 shadow-[10px_10px_0_#000]">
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
              className="pointer-events-auto manga-btn bg-[#FFD23F] px-4 py-2 text-xs font-black text-black"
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
