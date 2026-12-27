import { useRef, type CSSProperties } from 'react'
import { Images, Volume2, Zap } from 'lucide-react'
import type { CharacterEntry } from '../data/characters'
import { getSvgUrl } from '../data/svgRegistry'
import { preloadCharacterAudio } from '../utils/audioCache'

interface Props {
  character:CharacterEntry
  onSelect:(c:CharacterEntry)=>void
}

export function CharacterCard({character:c,onSelect}:Props){
  const frame=useRef<number>(0)
  const secondary=getSvgUrl(c.stand?.standSvgId ?? c.altSvgId)
  const roman=['','I','II','III','IV'][c.part]
  const voice=c.quotes.some(q=>q.voiceSrc)
  return <button type="button" className="folio" data-hero={c.id} aria-label={c.name+' · '+c.partTitle}
    style={{'--hero':c.accentColor,'--paper':c.cardTint,'--duo':c.secondaryColor} as CSSProperties}
    onClick={()=>onSelect(c)}
    onFocus={()=>preloadCharacterAudio(c)}
    onPointerEnter={()=>preloadCharacterAudio(c)}
    onPointerMove={e=>{
      if(e.pointerType!=='mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches)return
      const el=e.currentTarget,x=e.clientX,y=e.clientY
      cancelAnimationFrame(frame.current)
      frame.current=requestAnimationFrame(()=>{
        const r=el.getBoundingClientRect()
        el.style.setProperty('--rx',(4.5-9*(y-r.top)/r.height)+'deg')
        el.style.setProperty('--ry',(10*(x-r.left)/r.width-5)+'deg')
        el.style.setProperty('--glint',100*(x-r.left)/r.width+'%')
      })
    }}>
    <span className="folio-paper">
      <span className="folio-top"><b>PART {roman}</b><span>{c.tarotNumeral}</span><i><Zap size={14} fill="currentColor"/></i></span>
      <span className="folio-art">
        <span className="foil-ring"/>
        <span aria-hidden className="folio-glyph">{c.katakana.slice(0,4)}</span>
        {secondary&&<img loading="lazy" src={secondary} className="folio-support" alt=""/>}
        <img alt="" className="folio-face" loading="lazy" src={getSvgUrl(c.svgId)} />
        <span className="folio-sheen"/>
        <span className="foil-media">{voice&&<Volume2 size={13}/>}{c.animeStills.length>0&&<><Images size={12}/>{c.animeStills.length}</>}</span>
      </span>
      <span className="folio-label">
        <span>{c.tarotName}</span>
        <strong>{c.name}</strong>
        <small>{c.stand ? c.stand.name : c.campLabel}</small>
      </span>
    </span>
  </button>
}
