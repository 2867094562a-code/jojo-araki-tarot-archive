import React, { useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { jojoSound } from '../../utils/jojoSoundEngine';

export type TimeStopMode = 'dio' | 'jotaro' | null;

interface TimeStopOverlayProps {
  mode: TimeStopMode;
  onPlayVoice: (src?: string) => void;
  onFinish: () => void;
}

const DIO_9S_LINES = [
  { sec: 1, zh: '一秒过去了……', jp: '一秒経過……' },
  { sec: 2, zh: '两秒过去了……', jp: '二秒経過……' },
  { sec: 3, zh: '三秒过去了……', jp: '三秒経過……' },
  { sec: 4, zh: '四秒过去了……', jp: '四秒経過……' },
  { sec: 5, zh: '五秒过去了……', jp: '五秒経過……' },
  { sec: 6, zh: '六秒过去了……', jp: '六秒経過……' },
  { sec: 7, zh: '七秒过去了——压路机哒！！', jp: '七秒経過…ロードローラーだッ！！', roadRoller: true },
  { sec: 8, zh: '八秒过去了！木大木大木大！', jp: '八秒経過！無駄無駄無駄ァッ！' },
  { sec: 9, zh: '九秒过去了！这就是极限！！', jp: '九秒経過！これが限界だッ！！' },
];

const JOTARO_5S_LINES = [
  { sec: 1, zh: '一秒过去了……', jp: '一秒経過……' },
  { sec: 2, zh: '两秒过去了……', jp: '二秒経過……' },
  { sec: 3, zh: '三秒过去了……', jp: '三秒経過……' },
  { sec: 4, zh: '四秒过去了……', jp: '四秒経過……' },
  { sec: 5, zh: '五秒过去了——白金之星极限！', jp: '五秒経過…スタープラチナ・ザ・ワールド！' },
];

export const TimeStopOverlay: React.FC<TimeStopOverlayProps> = ({
  mode,
  onPlayVoice,
  onFinish,
}) => {
  const [phase, setPhase] = useState<'shockwave' | 'frozen' | 'resume'>('shockwave');
  const [secIdx, setSecIdx] = useState(0);

  const isDio = mode === 'dio';
  const lines = isDio ? DIO_9S_LINES : JOTARO_5S_LINES;
  const totalSecs = lines.length; // DIO = 9s, Jotaro = 5s!

  useEffect(() => {
    const cls = mode === 'dio' ? 'time-stopped-dio' : mode === 'jotaro' ? 'time-stopped-jotaro' : '';
    document.documentElement.classList.remove('time-stopped-dio', 'time-stopped-jotaro');
    if (!mode) return;

    setPhase('shockwave');
    setSecIdx(0);

    // Fire Iconic Web Audio Sub-Bass Time-Stop WHOOSH + Original Japanese Voice!
    jojoSound.playTimeStopEnter(mode);
    onPlayVoice(mode === 'dio' ? './voices/dio_q1_zawarudo.mp3' : './voices/jotaro_q3_sp_world.mp3');

    const timers: number[] = [];

    timers.push(
      window.setTimeout(() => {
        if (cls) document.documentElement.classList.add(cls);
        setPhase('frozen');
        setSecIdx(0);
        jojoSound.playTimeStopTick(1, mode);
      }, 460)
    );

    for (let i = 1; i < totalSecs; i++) {
      timers.push(
        window.setTimeout(() => {
          setSecIdx(i);
          jojoSound.playTimeStopTick(i + 1, mode);
          // DIO 7th-second ROAD ROLLER DA heavy slam + verified voice!
          if (mode === 'dio' && i === 6) {
            jojoSound.playRoadRollerSlam();
            onPlayVoice('./voices/dio_q2_roadroller.mp3');
          }
        }, 460 + i * 1000)
      );
    }

    timers.push(
      window.setTimeout(() => {
        setPhase('resume');
        jojoSound.playTimeResume();
        if (mode === 'jotaro') onPlayVoice('./voices/jotaro_q2_ora.mp3');
        document.documentElement.classList.remove('time-stopped-dio', 'time-stopped-jotaro');
      }, 460 + totalSecs * 1000)
    );

    timers.push(
      window.setTimeout(() => {
        onFinish();
      }, 460 + totalSecs * 1000 + 1350)
    );

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      document.documentElement.classList.remove('time-stopped-dio', 'time-stopped-jotaro');
    };
  }, [mode, totalSecs, onFinish, onPlayVoice]);

  if (!mode) return null;

  const currentLine = lines[Math.min(secIdx, lines.length - 1)];
  const accent = isDio ? '#FFD23F' : '#A855F7';
  const secondary = isDio ? '#FF1F7A' : '#38E8FF';

  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden">
      {/* Radial Expanding Time-Stop Shockwave */}
      {phase === 'shockwave' && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div
            className="h-24 w-24 rounded-full border-[18px]"
            style={{
              borderColor: accent,
              background: isDio
                ? 'radial-gradient(circle, rgba(255,210,63,0.55), rgba(155,77,255,0.68), transparent 72%)'
                : 'radial-gradient(circle, rgba(168,85,247,0.58), rgba(56,232,255,0.55), transparent 72%)',
              mixBlendMode: 'difference',
              animation: 'timeWaveExpand 0.48s cubic-bezier(0.15, 0.85, 0.3, 1) forwards',
            }}
          />
          <style>{`
            @keyframes timeWaveExpand {
              0% { transform: scale(0.4); opacity: 1; }
              100% { transform: scale(34); opacity: 0.92; }
            }
          `}</style>
        </div>
      )}

      {/* Frozen Countdown Phase (9s for DIO / 5s for Jotaro) */}
      {phase === 'frozen' && (
        <>
          <div className="pointer-events-none absolute inset-0 bg-black/42 backdrop-blur-[1px]" />

          {/* Giant Stopped Roman Numeral Clockface */}
          <svg
            viewBox="0 0 420 420"
            className="pointer-events-none absolute h-[78vh] w-[78vh] max-h-[640px] max-w-[640px] opacity-40"
          >
            <circle cx="210" cy="210" r="192" fill="none" stroke={accent} strokeWidth="6" />
            <circle cx="210" cy="210" r="168" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeDasharray="8 6" />
            {['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].map((num, i) => {
              const ang = (i / 12) * Math.PI * 2 - Math.PI / 2;
              return (
                <text
                  key={num}
                  x={210 + Math.cos(ang) * 145}
                  y={210 + Math.sin(ang) * 145}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={accent}
                  fontFamily="Georgia, serif"
                  fontWeight="900"
                  fontSize="24"
                >
                  {num}
                </text>
              );
            })}
            <line x1="210" y1="210" x2="210" y2="88" stroke="#FFFFFF" strokeWidth="8" strokeLinecap="round" />
            <line x1="210" y1="210" x2="298" y2="256" stroke={accent} strokeWidth="6" strokeLinecap="round" />
            <circle cx="210" cy="210" r="10" fill={accent} stroke="#000" strokeWidth="3" />
          </svg>

          <div className="relative z-10 flex max-w-3xl flex-col items-center px-6 text-center">
            <div
              className="mb-3 border-[3px] border-black px-5 py-1 text-sm font-black tracking-[0.22em] text-black shadow-[5px_5px_0_#000]"
              style={{ backgroundColor: accent }}
            >
              {isDio
                ? 'DIO · THE WORLD · 巅峰 9 秒时停（声效同步）'
                : 'JOTARO · STAR PLATINUM: THE WORLD · 5 秒时停（声效同步）'}
            </div>

            <div className="araki-title text-4xl sm:text-6xl italic text-white">
              {currentLine.zh}
            </div>
            <div
              className="mt-2.5 text-xl sm:text-2xl font-black tracking-widest drop-shadow-[3px_3px_0_#000]"
              style={{ color: accent }}
            >
              {currentLine.jp}
            </div>

            {/* DIO 7th-Second ROAD ROLLER DA Anime Still Impact! */}
            {isDio && secIdx >= 6 && (
              <div className="mt-4 w-72 sm:w-96 overflow-hidden border-4 border-black bg-[#FFD23F] p-1.5 shadow-[8px_8px_0_#000]">
                <img
                  src="./stills/dio_p3_2.webp"
                  alt="ROAD ROLLER DA"
                  className="h-36 sm:h-48 w-full border-2 border-black object-cover"
                />
                <div className="mt-1 text-xs font-black text-black">
                  {secIdx === 6
                    ? '第 7 秒名场面 · ROAD ROLLER DA!!'
                    : secIdx === 7
                    ? '承太郎时停抗性觉醒：「我的白金之星已经能动了！」'
                    : '第 9 秒极限到达 · 「现在已经没人能阻止我了！」'}
                </div>
              </div>
            )}

            {/* Progress Blocks (9 for DIO, 5 for Jotaro) */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-1.5">
              {lines.map((l, i) => (
                <span
                  key={l.sec}
                  className={`flex h-7 w-7 items-center justify-center border-2 border-black text-xs font-black transition-all ${
                    i <= secIdx ? 'text-black shadow-[2px_2px_0_#000]' : 'bg-zinc-900 text-zinc-500'
                  }`}
                  style={i <= secIdx ? { backgroundColor: accent } : undefined}
                >
                  {l.sec}
                </span>
              ))}
            </div>
            <div className="mt-3 text-xs font-bold tracking-wider text-zinc-200">
              网页所有动画、悬停与计时器已彻底静止（{currentLine.sec} / {totalSecs} 秒）
            </div>
          </div>
        </>
      )}

      {/* Resume Burst Phase */}
      {phase === 'resume' && (
        <div className="relative z-10 flex flex-col items-center justify-center px-4 text-center">
          <div
            className="pointer-events-none fixed inset-0 opacity-25"
            style={{ backgroundColor: accent }}
          />
          <div className="animate-ora-shake flex flex-col items-center">
            <div className="araki-title text-5xl sm:text-8xl italic" style={{ color: accent }}>
              {isDio ? '木大木大木大！！' : '欧拉欧拉欧拉！！'}
            </div>
            <div
              className="mt-3 border-4 border-black px-6 py-2 text-xl sm:text-2xl font-black text-white shadow-[6px_6px_0_#000]"
              style={{ backgroundColor: secondary }}
            >
              {isDio
                ? 'ムダムダムダ！！ · 然后，时间重新开始流动！'
                : 'オラオラオラ！！ · 然后，时间重新开始流动！'}
            </div>
          </div>
        </div>
      )}

      {/* Safe Escape Button */}
      <button
        type="button"
        onClick={() => {
          jojoSound.playTimeResume();
          document.documentElement.classList.remove('time-stopped-dio', 'time-stopped-jotaro');
          onFinish();
        }}
        className="manga-btn fixed right-6 bottom-6 z-[110] inline-flex items-center gap-2 bg-[#FFD23F] px-4 py-2 text-sm font-black text-black"
      >
        <RotateCcw className="h-4 w-4" />
        解除时停 / 恢复流动
      </button>
    </div>
  );
};
