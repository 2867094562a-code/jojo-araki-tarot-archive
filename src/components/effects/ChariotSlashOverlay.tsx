import { CasterTag } from '../morioh/CasterTag'
import './Stardust.css'
import { GlassStrike } from './OraBarrageOverlay'
import React from 'react';
import { X } from 'lucide-react';

interface ChariotSlashOverlayProps {
  active: boolean;
  onClose: () => void;
}

const SLASH_LINES = [
  { x1: -100, y1: 180, x2: 1540, y2: 40, delay: '0s', width: 10 },
  { x1: 1540, y1: 240, x2: -100, y2: 520, delay: '0.1s', width: 14 },
  { x1: -100, y1: 680, x2: 1540, y2: 260, delay: '0.19s', width: 12 },
  { x1: 1540, y1: 620, x2: -100, y2: 150, delay: '0.28s', width: 9 },
  { x1: -100, y1: 420, x2: 1540, y2: 760, delay: '0.36s', width: 13 },
  { x1: 240, y1: -80, x2: 1180, y2: 960, delay: '0.44s', width: 11 },
];

export const ChariotSlashOverlay: React.FC<ChariotSlashOverlayProps> = ({ active, onClose }) => {
  if (!active) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[90] overflow-hidden">
      <div className="sd-field"/>
      <div className="sd-streak" aria-hidden="true">
        {[-1,1].map(side=><div key={side} className="absolute inset-0" style={{rotate:side>0?'0deg':'145deg'}}>
          <svg className="sd-weapon" style={{animationDelay:side>0?'0s':'1.1s'}} viewBox="-500 -500 1000 1000" stroke="#16162b" strokeWidth="5" strokeLinejoin="round">
            <path d="M-493 -346L-193 -158L-493 -275L-232 -150L-469 -205L-186 -133L-319 -390L-228 -200Z" fill="#9dffff" stroke="none"/>
            <path d="M-390 -237L-370 -278L-206 -184L-220 -144Z" fill="#263b7e"/>
            <path d="M-261 -205Q-405 -76 -281 -54Q-201 -35 -145 -109" stroke="#f6c952" strokeWidth="20" fill="none"/>
            <ellipse cx="-192" cy="-148" rx="139" ry="81" transform="rotate(-52 -192 -148)" fill="#8498d5" stroke="#171531" strokeWidth="10"/>
            <ellipse cx="-182" cy="-143" rx="125" ry="57" transform="rotate(-52 -182 -143)" fill="#e9fbff" stroke="#276981" strokeWidth="11"/>
            <circle cx="-177" cy="-142" r="42" fill="#f1aa28"/>
            <path d="M-143 -155L388 292L-193 -117L-199 -168Z" fill="#ffffec"/>
            <path d="M-173 -133L388 292L-193 -117Z" fill="#43b2f7"/>
            <path d="M252 107L270 198L382 212L272 221L256 348L242 216L113 207L245 190Z" fill="#edffff" stroke="none"/>
          </svg>
        </div>)}
        <GlassStrike color="#bcffff" repeat delay={.15}/>
      </div>
      <CasterTag id="polnareff"/>
      {/* Multi-angle high-speed silver rapier slashes */}
      <svg viewBox="0 0 1440 900" preserveAspectRatio="none" className="h-full w-full motion-reduce:opacity-40">
        <defs>
          <linearGradient id="chariot_blade" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38E8FF" stopOpacity="0" />
            <stop offset="35%" stopColor="#FFFFFF" stopOpacity="1" />
            <stop offset="65%" stopColor="#D6F8FF" stopOpacity="1" />
            <stop offset="100%" stopColor="#38E8FF" stopOpacity="0" />
          </linearGradient>
        </defs>
        {SLASH_LINES.map(({ delay, width, ...line }, idx) => (
          <g
            key={idx}
            style={{ animation: `chariotSlice 2.2s ${delay} ease-out infinite both` }}
          >
            <line {...line} pathLength="1" strokeDasharray="1" stroke="#56E5FF" opacity=".32" strokeWidth={width * 3} />
            <line {...line} pathLength="1" strokeDasharray="1" stroke="#13213D" strokeWidth={width + 5} />
            <line {...line} pathLength="1" strokeDasharray="1" stroke="url(#chariot_blade)" strokeWidth={width} />
          </g>
        ))}
      </svg>

      {/* Speed Katakana Badge & Close */}
      <div className="pointer-events-auto fixed inset-x-3 bottom-[max(1rem,env(safe-area-inset-bottom))] sm:left-auto sm:right-6 z-[95] flex items-center justify-end gap-2">
        <div className="border-4 border-black bg-[#38E8FF] px-4 py-2 text-sm font-black text-black shadow-[5px_5px_0_#000]">
          银色战车 · 残影斩
        </div>
        <button
          type="button"
          onClick={onClose}
          className="manga-btn shrink-0 whitespace-nowrap min-h-11 inline-flex items-center gap-1 bg-[#FFD23F] px-3 py-2 text-sm font-black text-black"
        >
          <X className="h-4 w-4" />
          收回西洋剑
        </button>
      </div>

      <style>{`
        @keyframes chariotSlice {
          0% { stroke-dashoffset: 1; opacity: 0.95; }
          12% { stroke-dashoffset: 0; opacity: 1; }
          29%, 100% { stroke-dashoffset: -1; opacity: 0; }
        }
      `}</style>
    </div>
  );
};
