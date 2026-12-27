import { CasterTag } from '../morioh/CasterTag'
import './CaesarBubbles.css'
import React, { useState } from 'react';
import { X } from 'lucide-react';
import { jojoSound } from '../../utils/jojoSoundEngine';

export interface HamonWave {
  id: number;
  x: number;
  y: number;
}

interface BubbleItem {
  id: number;
  final?:boolean;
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
  if (waves.length === 0 && !bubblesActive) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[90] overflow-hidden">
      {bubblesActive&&<div className="cae-water" aria-hidden="true">
        {Array.from({length:28},(_,i)=><i key={i} style={{'--dx':64*Math.cos(i*2.4)+'vw','--dy':69*Math.sin(i*2.4)+'vh',
          width:7+i%6*5,animationDelay:-i*.32+'s'} as React.CSSProperties}/>)}
        <svg className="cae-cut" viewBox="-180 -180 360 360">
          {[-15,26,-61].map(a=><ellipse key={a} rx="150" ry="45" transform={`rotate(${a})`} fill="none" stroke="#e5ffff" strokeWidth="3"/>)}
        </svg>
      </div>}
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
              className="absolute rounded-full border-4 border-[#FFD23F]"
              style={{
                width: '40px',
                height: '40px',
                boxShadow: '0 0 22px #FFD23F, inset 0 0 12px #FFF5A8',
                animation: `hamonRing 0.95s ${ring * 0.14}s ease-out both`,
              }}
            />
          ))}
          <div
            className="katakana-glyph absolute whitespace-nowrap text-2xl sm:text-3xl text-[#FFD23F]"
            style={{ animation: 'hamonText 0.95s ease-out forwards' }}
          >
            コォォォーッ ⚡
          </div>
        </div>
      ))}

      {bubblesActive && <Bubbles onCloseBubbles={onCloseBubbles} onBubblePopped={onBubblePopped} />}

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
      `}</style>
    </div>
  );
};

function Bubbles({ onCloseBubbles, onBubblePopped }: Pick<HamonRippleOverlayProps, 'onCloseBubbles' | 'onBubblePopped'>) {
  const nextId = React.useRef(16);
  const [sprays,setSprays]=useState<{id:number;x:number;y:number}[]>([])
  const [legacy,setLegacy]=useState(0)
  const [poppedCount, setPoppedCount] = useState(0);
  const [bubbles, setBubbles] = useState<BubbleItem[]>(() =>
    Array.from({ length: 16 }, (_, idx) => ({
      id: idx,
      x: 13 + (idx % 4) * 24 + Math.random() * 2,
      y: 22 + Math.floor(idx / 4) * 18 + Math.random() * 2,
      size: (idx * 31 % 85) + 101,
      dur: 5.5 + Math.random() * 4.5,
      delay: (idx * 13 % 16) * .037,
    }))
  );

  const popBubble = (b: BubbleItem, e: React.MouseEvent) => {
    e.stopPropagation();
    jojoSound.playBubblePop();
    setPoppedCount((c) => c + 1);
    if (e.detail === 0) {
      const rect = e.currentTarget.getBoundingClientRect();
      onBubblePopped(rect.x + rect.width / 2, rect.y + rect.height / 2);
    } else {
      onBubblePopped(e.clientX, e.clientY);
    }
    const rect=e.currentTarget.getBoundingClientRect()
    const drop={id:b.id,x:rect.x+rect.width/2,y:rect.y+rect.height/2}
    setSprays(prev=>[...prev.slice(-7),drop])
    if(b.final)setLegacy(b.id)
    const replacement = {
      ...b,
      final:(poppedCount+1)%7===0,
      id: nextId.current++,
      size: 101 + Math.random() * 86,
      delay: 0,
    };
    setBubbles((prev) => prev.map((item) => item.id === b.id ? replacement : item));
  };

  return (
    <>
      {/* Caesar's Poppable Iridescent Rainbow Hamon Bubbles */}
      {bubbles.map((b) => (
        <button
          key={b.id}
          type="button"
          onClick={(e) => popBubble(b, e)}
          title={b.final?'最后的波纹':'点击戳破西撒的波纹泡泡！'}
          className={b.final?'cae-orb cae-final':'cae-orb'}
          style={{
            left:b.x+'%',
            top:`clamp(79px, ${b.y}%, 100% - 107px)`,
            '--sx':(50-b.x)+'vw','--sy':(50-b.y)+'vh',
            '--depth':b.size/186,'--wait':b.delay+'s','--period':b.dur+'s','--size':b.size+'px','--angle':b.id*77+'deg',
          } as React.CSSProperties}
        >
          <span className="cae-film" aria-hidden="true">
            <svg viewBox="-50 -50 100 100" fill="none">
              {b.final&&<>
                <path d="M-42 17Q-32 -23 -12 -5T42 -16Q31 22 15 17T-42 17Z" fill="#eab05c" stroke="#5f0b42" strokeWidth="2"/>
                <path d="M-34 10L-22 -2L-17 9L-12 -2L-2 13L6 6L15 13L32 0" stroke="#7d295a" strokeWidth="5"/>
                <circle r="19" stroke="#64203b" strokeWidth="9"/>
                <circle r="19" stroke="#ffe47d" strokeWidth="6"/>
                <path d="M-7 -19L-4 -26L5 -26L9 -19L4 -12H-3Z" fill="#dcfff3" stroke="#f8b954"/>
              </>}
              <path d="M-41 -4Q-40 -37 -6 -42Q-29 -35 -41 -4M-27 33Q6 59 35 23Q12 45 -27 33" fill="#fffbea"/>
              <path d="M-27 -26Q-11 -37 4 -33M39 -18Q48 3 38 15M-42 4L-38 15" strokeWidth="2.4" strokeLinecap="round" stroke="#d3fffd"/>
              <ellipse cx="-19" cy="-28" rx="11" ry="5" transform="rotate(-29 -19 -28)" fill="#fff"/>
              <circle cx="-29" cy="-13" r="3.5" fill="#fff"/>
              <path d="M34 -48Q32 -28 49 -29Q32 -28 31 -12Q32 -28 17 -30Q32 -28 34 -48" fill="white"/>
            </svg>
          </span>
        </button>
      ))}
      {sprays.map(s=><div className="cae-spray" key={s.id} style={{left:s.x,top:s.y}} onAnimationEnd={e=>{
        if(e.currentTarget===e.target)setSprays(prev=>prev.filter(it=>it.id!==s.id))
      }}>
        <svg viewBox="-148 -148 296 296">
          <path d="M-148 -27Q-47 -92 146 -37Q50 -70 -148 -27 M-141 52Q27 84 147 -12Q40 101 -141 52" fill="#c5fffc" stroke="#fff" strokeWidth="2"/>
          <path d="M-23 -104L-6 -19L43 -48L11 0L107 7L7 11L29 82L-3 28L-37 70L-16 11L-128 1L-22 -6Z" fill="#fff583"/>
        </svg>
        {Array.from({length:16},(_,i)=><i key={i} style={{'--turn':22.5*i+'deg','--reach':85+(i*47%120)+'px'} as React.CSSProperties}/>)}
      </div>)}
      {legacy>0&&<div key={legacy} className="cae-last" onAnimationEnd={()=>setLegacy(0)}>JOJO，收下我最后的波纹！</div>}
      <CasterTag id="caesar"/>

      {/* Caesar Bubble Counter & Close Bar */}
      <div className="pointer-events-auto fixed inset-x-3 bottom-[max(1rem,env(safe-area-inset-bottom))] sm:left-auto sm:right-6 z-[95] flex items-center justify-end gap-2">
        <div className="border-4 border-black bg-[#38E8FF] px-4 py-2 text-sm font-black text-black shadow-[5px_5px_0_#000]">
          波纹泡泡 · 戳破 {poppedCount} 枚
        </div>
        <button
          type="button"
          onClick={onCloseBubbles}
          className="manga-btn shrink-0 whitespace-nowrap min-h-11 inline-flex items-center gap-1 bg-[#FFD23F] px-3 py-2 text-sm font-black text-black"
        >
          <X className="h-4 w-4" />
          收起泡泡
        </button>
      </div>
    </>
  );
}
