import { CasterTag } from '../morioh/CasterTag'
import './Stardust.css'
import { GlassStrike } from './OraBarrageOverlay'
import { createPortal } from 'react-dom'
import React, { useEffect, useRef } from 'react';

interface SandFoolOverlayProps {
  active: boolean;
  onComplete: () => void;
}

/**
 * Iggy — The Fool Sand Scatter & Reform Transition!
 * Launches a dramatic swirling desert sand particle storm over the portrait stage
 * that dissolves and reforms Iggy / The Fool.
 */
export const SandFoolOverlay: React.FC<SandFoolOverlayProps> = ({ active, onComplete }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const complete = React.useEffectEvent(onComplete);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) { complete(); return; }

    const w = canvas.offsetWidth || 520;
    const h = canvas.offsetHeight || 560;
    const dpr = Math.min(1.3, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.scale(dpr, dpr);
    const cx = w * 0.5;
    const cy = h * 0.5;

    interface Grain {
      hx: number;
      hy: number;
      sx: number;
      sy: number;
      r: number;
      col: string;
    }

    const palette = ['#F5C451', '#E3A83B', '#FFE299', '#B87B22', '#FFF4CE', '#8F5B16'];
    const grains: Grain[] = [];
    for (let i = 0; i < 790; i++) {
      const ang = Math.random() * Math.PI * 2;
      const rad = Math.random() * Math.min(w, h) * 0.34;
      const hx = cx + Math.cos(ang) * rad * 0.72;
      const hy = cy + Math.sin(ang) * rad * 1.15;
      const driftAng = ang + (Math.random() - 0.5) * 1.2;
      const driftDist = Math.hypot(w,h) * (0.12 + Math.random() * 0.48);
      grains.push({
        hx,
        hy,
        sx: hx + Math.cos(driftAng) * driftDist,
        sy: hy + Math.sin(driftAng) * driftDist - 40,
        r: 1 + Math.random() ** 3 * 9,
        col: palette[i % palette.length],
      });
    }

    const mist = document.createElement('canvas')
    mist.width=mist.height=128
    const brush=mist.getContext('2d')
    if(!brush){complete(); return}
    const dust = brush.createRadialGradient(64,64,0,64,64,64)
    dust.addColorStop(0,'#fff7cf')
    dust.addColorStop(.5,'#f4a43899')
    dust.addColorStop(1,'#95432200')
    brush.fillStyle=dust
    brush.fillRect(0,0,128,128)
    let t0:number|undefined
    const totalMs = 2100;
    let raf = 0;

    const tick = (now: number) => {
      t0 ??= now
      const p = Math.min(1, (now - t0) / totalMs);
      ctx.clearRect(0, 0, w, h);

      // Scatter 0..0.48, swirl 0.48..0.58, reform 0.58..1.0
      const scatter =
        p < 0.48
          ? Math.sin((p / 0.48) * (Math.PI / 2))
          : p < 0.58
          ? 1
          : 1 - Math.sin(((p - 0.58) / 0.42) * (Math.PI / 2));

      const swirl = 3 * Math.PI * p;
      const cos = Math.cos(swirl) * scatter;
      const sin = Math.sin(swirl) * scatter;
      ctx.globalAlpha = Math.min(1, p * 6, (1 - p) * 6);
      // Arc-shaped streams of dust circulate at different depths before collapsing.
      ctx.save()
      ctx.translate(cx,cy)
      const radius=Math.min(cx,cy)
      for(let i=0;i<12;i++){
        const a=swirl*.55+i*2.4
        const r=radius*(.42+.09*i)*scatter
        const band=radius*(.25+.07*Math.cos(i))*scatter
        ctx.save()
        ctx.rotate(a)
        ctx.translate(r,0)
        ctx.scale(band*.93,band*2.6)
        ctx.drawImage(mist,-1,-1,2,2)
        ctx.restore()
      }
      ctx.restore()
      for (const g of grains) {
        const dx = g.sx - g.hx;
        const dy = g.sy - g.hy;
        const x = g.hx + dx * cos - dy * sin;
        const y = g.hy + dy * cos + dx * sin;
        ctx.fillStyle = g.col;
        const size=g.r*(.23+.73*scatter)
        if(g.r<5) ctx.fillRect(x,y,size,size)
        else {
          ctx.beginPath()
          ctx.moveTo(x,y-size*.66)
          ctx.lineTo(x+size,y-size*.34)
          ctx.lineTo(x+size*.4,y+size)
          ctx.lineTo(x-size*.72,y+size*.8)
          ctx.closePath()
          ctx.fill()
          ctx.fillStyle='#fff8bc'
          ctx.fillRect(x,y,size,2)
        }
      }
      ctx.globalAlpha = 1;

      if (p < 1) {
        raf = window.requestAnimationFrame(tick);
      } else {
        complete();
      }
    };

    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [active]);

  if (!active) return null;

  return createPortal(
    <div className="pointer-events-none fixed inset-0 z-[95] overflow-hidden">
      <div className="sd-field sand"/>
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      <div className="sd-streak">
        <GlassStrike color="#ffdb8a" delay={.48}/>
        <svg viewBox="-400 -400 800 800" aria-hidden="true" className="sd-gum" stroke="#23132b" strokeWidth="6">
          <defs><linearGradient id="sd-foil" x2="0" y2="1">
            {['#73312d','#e87d2c','#fff6c8','#c67738','#8b322b'].map((v,i)=><stop key={v} offset={i/4} stopColor={v}/>)}
          </linearGradient></defs>
          <path d="M-273 -116L223 -116L282 -89V100L228 129L-268 122L-279 93Z" fill="#663229"/>
          <path d="M-289 -108L-258 -125H242L277 -93V91L244 111H-267L-284 97Z" fill="url(#sd-foil)"/>
          <path d="M-187 -125H193V112H-187Z" fill="#382031"/>
          {[-1,1].map(i=><g key={i} transform={`scale(${i} 1)`}>
            <path d="M188 -124V108M211 -124V110" stroke="#fff7b1"/>
            <path d="M259 -94L228 -64L255 -31L226 17L252 85L246 99" fill="#ba5d32"/>
            <path d="M233 -94L259 -94L235 -69Z" fill="#ffe6bd" stroke="none"/>
          </g>)}
          <path d="M-30 -84Q0 -126 30 -84Q19 -48 -27 -65Z" fill="#d58347" stroke="#f4c588"/>
          <path d="M-23 -73Q-11 -84 16 -92" fill="none"/>
          <text y="18" textAnchor="middle" fontFamily="Georgia" fontWeight="900" fontSize="83" fill="#fff7c3" stroke="none">COFFEE</text>
          <text y="79" textAnchor="middle" fontWeight="900" fontSize="44" letterSpacing="6" fill="#ffd27a" stroke="none">咖啡口香糖</text>
        </svg>
      </div>
      <CasterTag id="iggy"/>
    </div>,document.body
  );
};
