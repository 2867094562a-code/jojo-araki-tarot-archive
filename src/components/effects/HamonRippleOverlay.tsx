import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { jojoSound } from '../../utils/jojoSoundEngine';

export interface HamonWave {
  id: number;
  x: number;
  y: number;
}

interface BubbleItem {
  id: number;
  x: number;
  y: number;
  size: number;
  dur: number;
  delay: number;
}

interface HamonRippleOverlayProps {
  waves: HamonWave[];
  bubblesActive: boolean;
  onCloseBubbles: () => void;
  onBubblePopped: (x: number, y: number) => void;
}

export const HamonRippleOverlay: React.FC<HamonRippleOverlayProps> = ({
  waves,
  bubblesActive,
  onCloseBubbles,
  onBubblePopped,
}) => {
  const [bubbles, setBubbles] = useState<BubbleItem[]>([]);
  const [poppedCount, setPoppedCount] = useState(0);

  useEffect(() => {
    if (!bubblesActive) {
      setBubbles([]);
      setPoppedCount(0);
      return;
    }
    const seed = Array.from({ length: 16 }, (_, idx) => ({
      id: Date.now() + idx,
      x: 8 + Math.random() * 84,
      y: 14 + Math.random() * 72,
      size: 56 + Math.random() * 52,
      dur: 5.5 + Math.random() * 4.5,
      delay: Math.random() * 1.4,
    }));
    setBubbles(seed);
    setPoppedCount(0);
  }, [bubblesActive]);

  const popBubble = (b: BubbleItem, e: React.MouseEvent) => {
    e.stopPropagation();
    jojoSound.playBubblePop();
    setPoppedCount((c) => c + 1);
    onBubblePopped(e.clientX, e.clientY);
    setBubbles((prev) => {
      const remaining = prev.filter((item) => item.id !== b.id);
      // Spawn a replacement bubble so the user can keep popping until they close!
      return [
        ...remaining,
        {
          id: Date.now() + Math.floor(Math.random() * 10000),
          x: 10 + Math.random() * 80,
          y: 16 + Math.random() * 68,
          size: 54 + Math.random() * 54,
          dur: 5.5 + Math.random() * 4,
          delay: 0,
        },
      ];
    });
  };

  if (waves.length === 0 && !bubblesActive) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[90] overflow-hidden">
      {/* Golden Concentric Hamon Ripples + Breathing Katakana + Static Sparks */}
      {waves.map((w) => (
        <div
          key={w.id}
          className="absolute"
          style={{ left: `${w.x}px`, top: `${w.y}px` }}
        >
          {[0, 1, 2].map((ring) => (
            <div
              key={ring}
              className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-[#FFD23F]"
              style={{
                width: '40px',
                height: '40px',
                boxShadow: '0 0 22px #FFD23F, inset 0 0 12px #FFF5A8',
                animation: `hamonRing 0.95s ${ring * 0.14}s ease-out forwards`,
              }}
            />
          ))}
          <div
            className="katakana-glyph absolute -translate-x-1/2 -translate-y-14 whitespace-nowrap text-2xl sm:text-3xl text-[#FFD23F]"
            style={{ animation: 'hamonText 0.95s ease-out forwards' }}
          >
            コォォォーッ ⚡
          </div>
        </div>
      ))}

      {/* Caesar's Poppable Iridescent Rainbow Hamon Bubbles */}
      {bubblesActive &&
        bubbles.map((b) => (
          <button
            key={b.id}
            type="button"
            onClick={(e) => popBubble(b, e)}
            title="点击戳破西撒的波纹泡泡！"
            className="pointer-events-auto absolute cursor-pointer rounded-full transition-transform hover:scale-110 active:scale-75"
            style={{
              left: `${b.x}%`,
              top: `${b.y}%`,
              width: `${b.size}px`,
              height: `${b.size}px`,
              background:
                'radial-gradient(circle at 30% 28%, rgba(255,255,255,0.92) 0%, rgba(120,240,255,0.42) 30%, rgba(255,80,190,0.34) 64%, rgba(255,210,63,0.52) 100%)',
              border: '3px solid rgba(255, 255, 255, 0.85)',
              boxShadow:
                '0 0 18px rgba(56, 232, 255, 0.65), inset 0 0 14px rgba(255, 210, 63, 0.65)',
              animation: `bubbleDrift ${b.dur}s ${b.delay}s ease-in-out infinite alternate`,
            }}
          >
            <span className="pointer-events-none absolute top-[18%] left-[22%] h-[22%] w-[28%] rotate-[-25deg] rounded-full bg-white/85" />
          </button>
        ))}

      {/* Caesar Bubble Counter & Close Bar */}
      {bubblesActive && (
        <div className="pointer-events-auto fixed bottom-6 right-6 z-[95] flex items-center gap-3">
          <div className="border-4 border-black bg-[#38E8FF] px-4 py-2 text-sm font-black text-black shadow-[5px_5px_0_#000]">
            西撒波纹泡泡 · 已戳破 {poppedCount} 枚！（点击泡泡触发黄金波纹）
          </div>
          <button
            type="button"
            onClick={onCloseBubbles}
            className="manga-btn inline-flex items-center gap-1 bg-[#FFD23F] px-3 py-2 text-sm font-black text-black"
          >
            <X className="h-4 w-4" />
            收起泡泡
          </button>
        </div>
      )}

      <style>{`
        @keyframes hamonRing {
          0% { transform: translate(-50%, -50%) scale(0.5); opacity: 1; }
          100% { transform: translate(-50%, -50%) scale(7.5); opacity: 0; }
        }
        @keyframes hamonText {
          0% { opacity: 0; transform: translate(-50%, -18px) scale(0.75); }
          30% { opacity: 1; transform: translate(-50%, -46px) scale(1.1); }
          100% { opacity: 0; transform: translate(-50%, -86px) scale(1.2); }
        }
        @keyframes bubbleDrift {
          0% { transform: translate(-18px, 14px) scale(0.96); }
          50% { transform: translate(14px, -22px) scale(1.04); }
          100% { transform: translate(-8px, -42px) scale(0.98); }
        }
      `}</style>
    </div>
  );
};
