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
            style={{ animation: `chariotSlice 0.92s ${delay} ease-out infinite both` }}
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
          28% { stroke-dashoffset: 0; opacity: 1; }
          68%, 100% { stroke-dashoffset: -1; opacity: 0; }
        }
      `}</style>
    </div>
  );
};
