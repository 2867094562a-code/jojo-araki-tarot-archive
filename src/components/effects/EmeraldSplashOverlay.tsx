import { CasterTag } from '../morioh/CasterTag'
import './Stardust.css'
import { GlassStrike } from './OraBarrageOverlay'
import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

interface EmeraldSplashOverlayProps {
  active: boolean;
  reroBursts: { id: number; x: number; y: number }[];
  onClose: () => void;
}

export const EmeraldSplashOverlay: React.FC<EmeraldSplashOverlayProps> = ({
  active,
  reroBursts,
  onClose,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    // Normalized perspective projection, including the contact and splinter phase.
    const shard=new Path2D('M-26 -32H21L43 -11L35 27L-3 43L-41 14L-44 -9Z')
    const facet=new Path2D('M-44 -9L-17 -12L4 17L35 27L-3 43L-41 14Z M21 -32L13 -16L26 2L43 -11Z')
    const shine=new Path2D('M-41 -9L-24 -30H19L-16 -13Z M-18 -10L14 -15L20 -1L-4 12Z')
    const flare=new Path2D('M-23 -66L-20 -23L13 -18L-19 -13L-22 18L-27 -15L-62 -18L-27 -23Z')
    const path=new Path2D('M0 0L49 -17L72 -6L146 -28M49 -17L78 -42M72 -6L80 9L116 18')
    let raf=0
    const start=performance.now()
    const draw=(now:number)=>{
      const t=(now-start)/1000
      const {width:w,height:h}=canvas
      ctx.clearRect(0,0,w,h)
      const edge=Math.min(w,h)
      const scale=edge/870
      ctx.lineJoin='round'
      ctx.save()
      ctx.translate(w/2,h*.49)
      const rad=Math.hypot(w,h)
      for(let i=0;i<18;i++){
        ctx.rotate(Math.PI/9)
        ctx.beginPath()
        ctx.moveTo(0,-rad)
        ctx.quadraticCurveTo(.33*edge,.09*edge,.68*rad,.73*rad)
        ctx.strokeStyle='#091d35';ctx.lineWidth=5;ctx.stroke()
        ctx.strokeStyle='#50ffc9';ctx.lineWidth=2;ctx.stroke()
        ctx.beginPath();ctx.arc(0,-.37*edge,5,0,Math.PI*2)
        ctx.fillStyle='#d6ffbf';ctx.fill()
      }
      ctx.restore()
      for(let k=0;k<4;k++){
        const shot=Math.floor(t/.36)-k
        if(shot<0)continue
        const age=t-shot*.36
        const count=w<600?7:10
        for(let j=0;j<count;j++){
          const a=2.4*shot+j*2*Math.PI/count
          const z=Math.min(1,Math.max(0,(age-.08*(j%3))/.67))
          const d=z**2.64
          const dist=j===0?.09:.34+.19*Math.sin(shot*1.3+j*7)
          const x=w*(.47+d*Math.cos(a)*dist)
          const y=h*(.5+d*Math.sin(a)*dist)
          const fade=Math.max(0,age-.08*(j%3)-.67)
          if(fade>.38||z===0)continue
          ctx.save();ctx.translate(x,y);ctx.rotate(a)
          const k=scale*(.12+d*(j===0?2.6:1.24))
          ctx.scale(k,k)
          ctx.globalAlpha=Math.min(1,z*4,1-fade/.38)
          ctx.fillStyle='#68ffd1bb'
          ctx.beginPath();ctx.moveTo(-194,0);ctx.lineTo(0,-25);ctx.lineTo(6,27);ctx.fill()
          ctx.rotate(2*z)
          if(fade){
            for(let i=0;i<7;i++){
              ctx.rotate(.898)
              ctx.strokeStyle='#b5ffec';ctx.lineWidth=1.4;ctx.stroke(path)
              ctx.fillStyle='#6bffd5';ctx.fillRect(57+fade*246,7,13,8)
            }
          }
          ctx.fillStyle='#03dd9c';ctx.fill(shard)
          ctx.strokeStyle='#061c31';ctx.lineWidth=4;ctx.stroke(shard)
          ctx.fillStyle='#056278';ctx.fill(facet)
          ctx.fillStyle='#abffc1';ctx.fill(shine)
          ctx.fillStyle='#fffff2';ctx.fill(flare)
          ctx.restore()
        }
      }
      raf=window.requestAnimationFrame(draw)
    }
    raf=window.requestAnimationFrame(draw)

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [active]);

  if (!active && reroBursts.length === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[90] overflow-hidden">
      {active && <><div className="sd-field emerald"/><CasterTag id="kakyoin"/><div className="sd-streak"><GlassStrike color="#ccffec" repeat delay={.44}/></div></>}
      {active && <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />}

      {active && (
        <div className="pointer-events-auto fixed inset-x-3 bottom-[max(1rem,env(safe-area-inset-bottom))] sm:left-auto sm:right-6 z-[95] flex items-center justify-end gap-2">
          <div className="border-4 border-black bg-[#00F59B] px-4 py-2 text-sm font-black text-black shadow-[5px_5px_0_#000]">
            半径 20 米 · 绿宝石水花
          </div>
          <button
            type="button"
            onClick={onClose}
            className="manga-btn shrink-0 whitespace-nowrap min-h-11 inline-flex items-center gap-1 bg-[#FFD23F] px-3 py-2 text-sm font-black text-black"
          >
            <X className="h-4 w-4" />
            停止发射
          </button>
        </div>
      )}

      {/* Secret Cherry Click Rero-Rero Floating Comic Text */}
      {reroBursts.map((r) => (
        <div
          key={r.id}
          className="katakana-glyph absolute whitespace-nowrap text-2xl sm:text-4xl text-[#FF3879]"
          style={{
            left: `clamp(min(45vw, 175px), ${r.x}%, 100% - min(45vw, 175px))`,
            top: `${r.y}%`,
            animation: 'reroFloat 0.95s ease-out forwards',
          }}
        >
          レロレロレロ!! 🍒
        </div>
      ))}

      <style>{`
        @keyframes reroFloat {
          0% { opacity: 0; transform: translate(-50%, 0) scale(0.6) rotate(-8deg); }
          25% { opacity: 1; transform: translate(-50%, -26px) scale(1.15) rotate(6deg); }
          100% { opacity: 0; transform: translate(-50%, -88px) scale(1.25) rotate(-5deg); }
        }
      `}</style>
    </div>
  );
};
