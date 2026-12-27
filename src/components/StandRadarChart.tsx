import React from 'react';
import type { StandProfile, StatGrade } from '../data/characters';

interface StandRadarChartProps {
  stand: StandProfile;
  accentColor: string;
}

const GRADE_SCORE: Record<StatGrade, number> = {
  A: 5,
  B: 4,
  C: 3,
  D: 2,
  E: 1,
  '?': 2.5,
};

const AXES: { key: keyof StandProfile['stats']; label: string }[] = [
  { key: 'power', label: '破坏力' },
  { key: 'speed', label: '速度' },
  { key: 'range', label: '射程' },
  { key: 'stamina', label: '持续力' },
  { key: 'precision', label: '精密动作性' },
  { key: 'potential', label: '成长性' },
];

export const StandRadarChart: React.FC<StandRadarChartProps> = ({ stand, accentColor }) => {
  const cx = 170;
  const cy = 152;
  const maxR = 94;

  const pointFor = (idx: number, ratio: number) => {
    const angle = -Math.PI / 2 + (idx * Math.PI * 2) / 6;
    return {
      x: cx + Math.cos(angle) * maxR * ratio,
      y: cy + Math.sin(angle) * maxR * ratio,
    };
  };

  const dataPts = AXES.map((a, idx) => pointFor(idx, (GRADE_SCORE[stand.stats[a.key]] ?? 1) / 5));
  const polygonPoints = dataPts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  return (
    <div className="manga-box relative overflow-hidden bg-[#FFF9E8] p-4 text-[#12091F] halftone-card">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b-[3px] border-black pb-2">
        <div>
          <div className="text-[11px] font-black tracking-widest text-[#7C3AED]">
            STAND PARAMETERS · {stand.tarotOrGod}
          </div>
          <h4 className="text-xl font-black text-[#12091F]">
            {stand.name}
            <span className="ml-2 text-sm font-bold text-[#FF1F7A]">{stand.jpName}</span>
          </h4>
        </div>
        <span className="border-2 border-black bg-[#FFD23F] px-2.5 py-0.5 text-xs font-black text-black shadow-[2px_2px_0_#000]">
          {stand.enName}
        </span>
      </div>

      <p className="mb-3 text-sm font-medium leading-relaxed text-[#34244A]">
        {stand.abilitySummary}
      </p>

      <div className={AXES.some(axis => stand.stats[axis.key] !== '?')
        ? "grid grid-cols-1 items-center gap-3 sm:grid-cols-[1.15fr_0.85fr]"
        : "hidden"}>
        <svg viewBox="0 0 340 304" className="mx-auto w-full max-w-[295px] overflow-visible">
          <circle cx={cx} cy={cy} r={maxR + 10} fill="#160B2A" stroke="#000" strokeWidth="4" />
          <circle cx={cx} cy={cy} r={maxR + 10} fill="none" stroke="#FFD23F" strokeWidth="2" strokeDasharray="6 4" />

          {[1, 2, 3, 4, 5].map((ring) => {
            const pts = AXES.map((_, idx) => pointFor(idx, ring / 5))
              .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
              .join(' ');
            return (
              <polygon
                key={ring}
                points={pts}
                fill="none"
                stroke={ring === 5 ? '#FFD23F' : 'rgba(255,255,255,0.22)'}
                strokeWidth={ring === 5 ? 2 : 1}
              />
            );
          })}

          {AXES.map((axis, idx) => {
            const p = pointFor(idx, 1);
            return (
              <line
                key={axis.key}
                x1={cx}
                y1={cy}
                x2={p.x}
                y2={p.y}
                stroke="rgba(255,255,255,0.22)"
                strokeWidth="1.2"
              />
            );
          })}

          <polygon
            points={polygonPoints}
            fill={accentColor}
            fillOpacity="0.45"
            stroke="#000000"
            strokeWidth="5"
            strokeLinejoin="round"
          />
          <polygon
            points={polygonPoints}
            fill="none"
            stroke="#FFD23F"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />

          {AXES.map((axis, idx) => {
            const vp = dataPts[idx];
            const lp = pointFor(idx, 1.33);
            const grade = stand.stats[axis.key];
            return (
              <g key={axis.key}>
                <circle cx={vp.x} cy={vp.y} r="5.5" fill="#FFD23F" stroke="#000" strokeWidth="2.5" />
                <text x={lp.x} y={lp.y - 6} textAnchor="middle" fill="#12091F" fontSize="12" fontWeight="900">
                  {axis.label}
                </text>
                <text
                  x={lp.x}
                  y={lp.y + 11}
                  textAnchor="middle"
                  fill={grade === 'A' ? '#D97706' : grade === 'B' ? '#059669' : '#E11D48'}
                  fontSize="15"
                  fontWeight="900"
                >
                  {grade}
                </text>
              </g>
            );
          })}
        </svg>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-1">
          {AXES.map((axis) => {
            const grade = stand.stats[axis.key];
            const pct = (GRADE_SCORE[grade] / 5) * 100;
            return (
              <div
                key={axis.key}
                className="flex items-center justify-between border-2 border-black bg-white px-2.5 py-1.5 shadow-[3px_3px_0_#000]"
              >
                <div className="min-w-0">
                  <div className="text-xs font-black text-[#12091F]">{axis.label}</div>
                  <div className="mt-1 h-2 w-24 overflow-hidden border border-black bg-[#EDE4FF]">
                    <div
                      className="h-full transition-all duration-300"
                      style={{ width: `${pct}%`, backgroundColor: accentColor }}
                    />
                  </div>
                </div>
                <span
                  className="ml-2 flex h-7 w-7 shrink-0 items-center justify-center border-2 border-black text-sm font-black text-black"
                  style={{
                    backgroundColor:
                      grade === 'A' ? '#FFD23F' : grade === 'B' ? '#00F59B' : grade === 'C' ? '#38E8FF' : '#FF85B3',
                  }}
                >
                  {grade}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
