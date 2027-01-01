import { useEffect, useRef, type CSSProperties } from 'react'
import { X, RotateCw } from 'lucide-react'
import type { CharacterEntry } from '../../data/characters'
import { getSvgUrl } from '../../data/svgRegistry'
import { jojoSound } from '../../utils/jojoSoundEngine'
import type { Cue } from '../AbilityStage'
import { background, palette, plate, render } from './print'
import { playFoley } from './foley'
import type { Frame } from './frame'
import './show.css'

type Props={
  c:CharacterEntry
  cue:Cue
  portrait:string
  onFinish:()=>void
  onReplay:(x?:number,y?:number)=>void
}
const image=(url:string)=>{
  const img=new Image()
  img.src=url
  return img.decode().then(()=>img)
}

export function MoriohShow({c,cue,portrait,onFinish,onReplay}:Props) {
  const stage=useRef<HTMLDialogElement>(null)
  const canvas=useRef<HTMLCanvasElement>(null)
  const {id}=c
  const hint:Record<string,string>={
    joseph_p2:'再猜一句',lisalisa:'再次挥出围巾',santana:cue.count%2?'撑开肋骨':'再次包围',
    suzi_q:'下一张明信片 · '+((cue.count-1)%3+1)+' / 3',
    tarkus:cue.count%2?'击碎锁链':'重新锁紧',empress:cue.count<6?'继续喂养':'重新寄生',
    tamami:cue.count%2?'再点一次，挣脱心锁':'再次上锁',
    koichi:cue.count%2?'切回原来发型':'再次觉醒',
    tonio:cue.count%2?'换一份焦糖布丁':'再来一盘意面',akira:'点哪里，电流就追到哪里',
    bug_eaten:'点一下，让毒针反弹到这里',
    shigechi:'再搜一轮零钱',rohan:'翻到下一页',
    kira_p4:cue.quick?'重新安放炸弹':'点击提前引爆',
  }
  const action=useRef<HTMLSpanElement>(null)
  useEffect(()=>{
    const el=stage.current!, screen=canvas.current!
    const ctx=screen.getContext('2d')
    if(!ctx){onFinish();return}
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
    let stop=false,raf=0
    let silence=()=>{}
    const support=getSvgUrl(c.stand?.standSvgId)
    const food=id==='tonio'?getSvgUrl('tonio_pasta'):undefined
    const barrel=id==='bug_eaten'?getSvgUrl('ratt_front'):undefined
    const duration=id==='bug_eaten'?3.8:id==='tonio'?3.85:id==='akira'?3.5:id==='suzi_q'?4.6:id==='joseph_p2'?3.6:id==='kira_p4'?(cue.quick?1.6:3.25):2.85
    const memory=cue.count%2?'你翻开了岸边露伴的档案':'你第'+cue.count+'次打开了天堂之门'
    const f:Frame={ctx,id,t:0,duration,quick:cue.quick,count:cue.count,memory,
      origin: cue.origin,pass:'back',left:0,top:0,right:1000,bottom:1000}
    el.showModal()
    const dismiss=(e:KeyboardEvent)=>{
      if(e.key==='Escape'){
        e.preventDefault();e.stopPropagation();onFinish()
      }
    }
    window.addEventListener('keydown',dismiss,true)
    Promise.all([image(portrait),support?image(support):undefined,food?image(food):undefined,barrel?image(barrel):undefined]).then(([user,stand,dish,front])=>{
      if(stop)return
      f.barrel=front
      f.food=dish
      f.spirit=stand
      const print=plate(id,user,stand)
      let bg:HTMLCanvasElement
      let dirty=true,w=0,h=0
      const size=()=>{
        w=el.clientWidth;h=el.clientHeight
        const density=Math.min(window.devicePixelRatio||1,2,2050/Math.max(w,h))
        screen.width=Math.max(1,Math.round(w*density));screen.height=Math.max(1,Math.round(h*density))
        const unit=Math.min(screen.width,screen.height)/1000
        f.left=500-screen.width/(unit*2);f.right=1000-f.left
        f.top=500-screen.height/(unit*2);f.bottom=1000-f.top
        ctx.setTransform(unit,0,0,unit,-f.left*unit,-f.top*unit)
        bg=background(f,(c.stand?.enName ?? c.tarotName))
        dirty=true
      }
      size()
      const start=performance.now()
      silence=playFoley(jojoSound.getEffectsContext(),id,cue.count,cue.quick)
      let frozen=false,detonated=false
      const tick=(now:number)=>{
        if(stop)return
        const t=Math.max(0,(now-start)/1000)
        if(t>=duration){onFinish();return}
        if(w!==el.clientWidth||h!==el.clientHeight)size()
        const hold=id==='jotaro_p4'&&t>=.6&&t<1.9
        if(!dirty&&((reduced&&!(id==='kira_p4'&&!cue.quick&&!detonated&&t>=1.65))||hold&&frozen)){
          raf=requestAnimationFrame(tick)
          return
        }
        if(id==='kira_p4'&&!detonated && !cue.quick && t>=1.65){
          if(action.current)action.current.textContent='重新安放炸弹'
          detonated=true
        }
        dirty=false;frozen=hold
        f.t=reduced?(id==='bug_eaten'?2.34:id==='tonio'?1.69:id==='akira'?1.58:id==='kira_p4'?(cue.quick ? .26 : detonated ? 1.91 : 1.14):id==='josuke_p4'?.77:c.part===2?1.66:1.22):t
        if(el.dataset.frozen!==String(hold)) el.dataset.frozen=String(hold)
        const fade=Math.min(1,(duration-t)/.27,(t+.02)/.09)
        el.style.opacity=String(reduced?1:fade)
        el.style.setProperty('--progress',String(t/duration))
        ctx.clearRect(f.left-2,f.top-2,f.right-f.left+4,f.bottom-f.top+4)
        render(f,print,bg,c)
        raf=requestAnimationFrame(tick)
      }
      tick(start)
    }).catch(err=>{if(!stop){console.error('Could not show ability',err);onFinish()}})
    return ()=>{
      stop=true;cancelAnimationFrame(raf);silence()
      window.removeEventListener('keydown',dismiss,true)
      el.close()
    }
  },[id,c,cue,portrait,onFinish])
  return <dialog className="morioh-show" ref={stage} data-show={id} aria-label={c.easterEgg!.buttonLabel}
    onClick={e=>e.stopPropagation()} onCancel={e=>{e.preventDefault();onFinish()}}
    style={{'--beam':palette(id)[2]} as CSSProperties}>
    <button type="button" className="morioh-action" onClick={e=>e.detail?onReplay(e.clientX,e.clientY):onReplay()}>
      <canvas ref={canvas}/>
      <span className="morioh-byline">{c.name} <b>★</b> {(c.stand?.enName ?? c.tarotName)}</span>
      <span className="morioh-hint"><RotateCw size={15}/><span ref={action}>{hint[id]??'再发动一次'}</span></span>
    </button>
    <button className="morioh-close" type="button" onClick={onFinish} aria-label="结束能力演出"><X size={22}/></button>
  </dialog>
}
