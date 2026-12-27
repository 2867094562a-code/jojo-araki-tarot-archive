import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { getImmediateCachedUrl, preloadAudioUrl } from '../../utils/audioCache';
import { jojoSound } from '../../utils/jojoSoundEngine';

export type TimeStopMode = 'dio' | 'jotaro' | null;

interface TimeStopOverlayProps {
  mode: TimeStopMode;
  muted: boolean;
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

// Remount only on a new time stop, keeping the clock independent of parent renders.
export const TimeStopOverlay: React.FC<TimeStopOverlayProps> = (props) =>
  props.mode ? <ActiveTimeStop key={props.mode} {...props} /> : null;

const ActiveTimeStop: React.FC<TimeStopOverlayProps> = ({
  mode,
  muted,
  onFinish,
}) => {
  const [phase, setPhase] = useState<'shockwave' | 'frozen' | 'resume'>('shockwave');
  const [secIdx, setSecIdx] = useState(0);

  const onFinishRef = useRef(onFinish);
  const mutedRef = useRef(muted);
  const activeAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  useEffect(() => {
    mutedRef.current = muted;
    if (muted && activeAudioRef.current) {
      activeAudioRef.current.pause();
    }
  }, [muted]);

  const stopActiveAudio = () => {
    if (activeAudioRef.current) {
      activeAudioRef.current.pause();
      activeAudioRef.current.currentTime = 0;
      activeAudioRef.current = null;
    }
  };

  useEffect(() => {
    const cls = mode === 'dio' ? 'time-stopped-dio' : mode === 'jotaro' ? 'time-stopped-jotaro' : '';
    document.documentElement.classList.remove('time-stopped-dio', 'time-stopped-jotaro');
    stopActiveAudio();
    if (!mode) return;

    let cancelled = false;
    let clipId = 0;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      onFinishRef.current();
    };
    window.addEventListener('keydown', onKeyDown, true);
    const totalSecs = mode === 'dio' ? DIO_9S_LINES.length : JOTARO_5S_LINES.length;

    const playCachedClip = (src: string, volume = 0.96) => {
      if (cancelled || mutedRef.current) return;
      const id = ++clipId;
      const fire = (url: string) => {
        if (cancelled || id !== clipId || mutedRef.current) return;
        try {
          stopActiveAudio();
          const a = new Audio(url);
          a.volume = volume;
          activeAudioRef.current = a;
          void a.play().catch(() => {});
        } catch {
          // ignore autoplay error
        }
      };
      const immediate = getImmediateCachedUrl(src);
      if (immediate) {
        fire(immediate);
      } else {
        void preloadAudioUrl(src).then((url) => {
          if (url) fire(url);
        });
      }
    };

    // 1. Entry shout + FULL thunderous original anime Time Stop bass-drop SFX (0ms cached!)
    const entrySrc = mode === 'dio' ? './voices/timestop_dio_enter.mp3' : './voices/timestop_jotaro_enter.mp3';
    playCachedClip(entrySrc, 0.96);

    // Pre-warm DIO MUDA clip immediately if not already cached
    if (mode === 'dio') {
      void preloadAudioUrl('./voices/timestop_dio_muda.mp3');
    }

    const timers: number[] = [];

    // 2. Enter frozen countdown (Second 1 + crisp clock second-hand TICK!)
    timers.push(
      window.setTimeout(() => {
        if (cls) document.documentElement.classList.add(cls);
        setPhase('frozen');
        setSecIdx(0);
        if (!mutedRef.current) jojoSound.playTimeStopTick(1, mode);
      }, 480)
    );

    // 3. Per-second countdown ticks (2..9s DIO / 2..5s Jotaro) with mechanical second-hand TICK-TOCK
    for (let i = 1; i < totalSecs; i++) {
      timers.push(
        window.setTimeout(() => {
          setSecIdx(i);
          if (!mutedRef.current) jojoSound.playTimeStopTick(i + 1, mode);
        }, 480 + i * 1000)
      );
    }

    // 4. Resume burst — keep DIO's iconic "木大木大木大！"; Jotaro stays clean & silent!
    const resumeDurationMs = mode === 'dio' ? 2550 : 1500;
    timers.push(
      window.setTimeout(() => {
        setPhase('resume');
        document.documentElement.classList.remove('time-stopped-dio', 'time-stopped-jotaro');
        if (mode === 'dio') {
          playCachedClip('./voices/timestop_dio_muda.mp3', 0.95);
        }
      }, 480 + totalSecs * 1000)
    );

    // 5. Clean guaranteed auto-exit
    timers.push(
      window.setTimeout(() => {
        document.documentElement.classList.remove('time-stopped-dio', 'time-stopped-jotaro');
        stopActiveAudio();
        onFinishRef.current();
      }, 480 + totalSecs * 1000 + resumeDurationMs)
    );

    return () => {
      window.removeEventListener('keydown', onKeyDown, true);
      cancelled = true;
      timers.forEach((id) => window.clearTimeout(id));
      stopActiveAudio();
      document.documentElement.classList.remove('time-stopped-dio', 'time-stopped-jotaro');
    };
  }, [mode]);

  if (!mode) return null;

  const isDio = mode === 'dio';
  const lines = isDio ? DIO_9S_LINES : JOTARO_5S_LINES;
  const totalSecs = lines.length;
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
          <div className="pointer-events-none absolute inset-0 bg-black/60" />

          {/* Giant Roman Numeral Clockface with Live-Ticking Mechanical Second Hand */}
          <svg
            viewBox="0 0 420 420"
            className="pointer-events-none absolute h-[min(96vw,74dvh)] w-[min(96vw,74dvh)] max-h-[600px] max-w-[600px] opacity-45"
          >
            <circle cx="210" cy="210" r="192" fill="none" stroke={accent} strokeWidth="6" />
            <circle cx="210" cy="210" r="168" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeDasharray="8 6" />
            {Array.from({ length: 60 }).map((_, idx) => {
              const ang = (idx / 60) * Math.PI * 2 - Math.PI / 2;
              const isMajor = idx % 5 === 0;
              const r1 = isMajor ? 174 : 181;
              const r2 = 188;
              return (
                <line
                  key={idx}
                  x1={210 + Math.cos(ang) * r1}
                  y1={210 + Math.sin(ang) * r1}
                  x2={210 + Math.cos(ang) * r2}
                  y2={210 + Math.sin(ang) * r2}
                  stroke={isMajor ? accent : '#FFFFFF'}
                  strokeWidth={isMajor ? 3 : 1.2}
                  opacity={isMajor ? 0.9 : 0.45}
                />
              );
            })}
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
            {/* Frozen Hour & Minute Hands */}
            <line x1="210" y1="210" x2="210" y2="96" stroke="#FFFFFF" strokeWidth="8" strokeLinecap="round" />
            <line x1="210" y1="210" x2="294" y2="254" stroke={accent} strokeWidth="6" strokeLinecap="round" />
            {/* Live Mechanical Ticking Second Hand (steps 6 deg per second in sync with TICK-TOCK SFX!) */}
            <g
              style={{
                transform: `rotate(${(secIdx + 1) * 6}deg)`,
                transformOrigin: '210px 210px',
                transition: 'transform 140ms cubic-bezier(0.22, 1.45, 0.36, 1)',
              }}
            >
              <line x1="210" y1="242" x2="210" y2="54" stroke={secondary} strokeWidth="3.5" strokeLinecap="round" />
              <circle cx="210" cy="64" r="5" fill={secondary} />
            </g>
            <circle cx="210" cy="210" r="10" fill={accent} stroke="#000" strokeWidth="3" />
          </svg>

          <div className="relative z-10 flex max-w-3xl pb-12 flex-col items-center px-4 sm:px-6 text-center">
            <div
              className="mb-3 border-[3px] border-black px-4 py-1 text-xs sm:text-sm font-black tracking-[0.18em] text-black shadow-[5px_5px_0_#000]"
              style={{ backgroundColor: accent }}
            >
              {isDio
                ? 'DIO · THE WORLD · 巅峰 9 秒时停'
                : 'JOTARO · STAR PLATINUM: THE WORLD · 5 秒时停'}
            </div>

            <div className="araki-title text-[clamp(1.35rem,min(6.3vw,9dvh),3.75rem)] italic text-white">
              {currentLine.zh}
            </div>
            <div
              className="mt-2 text-[clamp(0.85rem,4vw,1.5rem)] font-black tracking-widest drop-shadow-[3px_3px_0_#000]"
              style={{ color: accent }}
            >
              {currentLine.jp}
            </div>

            {/* DIO 7th-Second ROAD ROLLER DA Visual Impact (Silent!) */}
            {isDio && secIdx >= 6 && (
              <div className="mt-4 w-72 max-w-full sm:w-96 [@media(max-height:560px)]:hidden overflow-hidden border-4 border-black bg-[#FFD23F] p-1.5 shadow-[8px_8px_0_#000]">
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
            <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
              {lines.map((l, i) => (
                <span
                  key={l.sec}
                  className={`flex size-6 sm:size-7 items-center justify-center border-2 border-black text-xs font-black transition-all ${
                    i <= secIdx ? 'text-black shadow-[2px_2px_0_#000]' : 'bg-zinc-900 text-zinc-500'
                  }`}
                  style={i <= secIdx ? { backgroundColor: accent } : undefined}
                >
                  {l.sec}
                </span>
              ))}
            </div>
            <div className="mt-3 text-xs font-bold tracking-wider text-zinc-200 [@media(max-height:460px)]:hidden">
              时间静止（{currentLine.sec} / {totalSecs} 秒）
            </div>
          </div>
        </>
      )}

      {/* Resume Burst Phase (Pure Visual, Silent!) */}
      {phase === 'resume' && (
        <div className="relative z-10 flex flex-col items-center justify-center px-4 text-center">
          <div
            className="pointer-events-none fixed inset-0 opacity-25"
            style={{ backgroundColor: accent }}
          />
          <div className="animate-ora-shake flex flex-col items-center">
            <div className="araki-title text-4xl sm:text-8xl italic" style={{ color: accent }}>
              {isDio ? '木大木大木大！！' : '欧拉欧拉欧拉！！'}
            </div>
            <div
              className="mt-3 border-4 border-black px-5 py-2 text-base sm:text-2xl font-black text-white shadow-[6px_6px_0_#000]"
              style={{ backgroundColor: secondary }}
            >
              {isDio
                ? '時は動き出す！ · 然后，时间重新开始流动！'
                : '時は動き始めた！ · 然后，时间重新开始流动！'}
            </div>
          </div>
        </div>
      )}

      {/* Safe Escape Button (Silent!) */}
      <button
        type="button"
        onClick={() => {
          stopActiveAudio();
          document.documentElement.classList.remove('time-stopped-dio', 'time-stopped-jotaro');
          onFinishRef.current();
        }}
        className="manga-btn fixed right-4 min-h-11 bottom-[max(1rem,env(safe-area-inset-bottom))] z-[110] inline-flex items-center gap-2 bg-[#FFD23F] px-4 py-2 text-xs sm:text-sm font-black text-black"
      >
        <RotateCcw className="h-4 w-4" />
        解除时停
      </button>
    </div>
  );
};
