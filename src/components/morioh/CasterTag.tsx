import { CHARACTERS, type EasterEggType } from '../../data/characters'
import { getSvgUrl } from '../../data/svgRegistry'
import type { CSSProperties } from 'react'
import './caster.css'

export function CasterTag({id,egg}:{id?:string;egg?:EasterEggType|null}) {
  const c=CHARACTERS.find(person=>id ? person.id===id : egg&&person.easterEgg?.type===egg)
  if(!c)return null
  const second=getSvgUrl(c.stand?.standSvgId)
  return <>
    {c.id==='dio_p1' && <div className="vampire-frost" aria-hidden>
      <div className="frozen-facets">
        {Array.from({length:34},(_,i)=><i key={i} style={{'--n':i,'--size':(.4+.55*(.5+.5*Math.cos(i*4.81))),'--wait':Math.abs(Math.sin(i*32))*.78+'s'} as CSSProperties}/>)}
      </div>
      <div className="frozen-breath"/>
      <svg className="frost-star" viewBox="-225 -225 450 450">
        {Array.from({length:6},(_,i)=><g key={i} transform={'rotate('+60*i+')'}>
          <path d="M0 0L-32 -57 -19 -101 -9 -141 0 -209 7 -148 20 -100 33 -53Z" fill="#96ecff" stroke="#0b3567" strokeWidth="4"/>
          <path d="M0 0L-31 -54 -9 -141 0 -204 1 -76Z" fill="#f8feff"/>
          <path d="M0 -204L6 -148 20 -100 33 -53 3 -90Z" fill="#4582ce"/>
          <path d="M-18 -111L-62 -147 -48 -104 0 -71 46 -105 62 -147 17 -111 0 -96Z" fill="#72ceff" stroke="#122e68" strokeWidth="4" strokeLinejoin="round"/>
          <path d="M-56 -136L-4 -93 0 -79 -45 -108Z M0 -86L55 -137 45 -109Z" fill="white"/>
          <path d="M0 0L-42 -56 0 -90 42 -56Z" fill="#fff" stroke="#2076ad" strokeWidth="2"/>
          <path d="M0 0V-90L42 -56Z" fill="#93ccfd"/>
        </g>)}
        <path d="M-58 -36L0 -68 58 -36 58 35 0 68 -58 35Z" fill="#175fa4" stroke="#e2ffff" strokeWidth="6"/>
        <path d="M-52 -30L0 -61 52 -30 14 -13 -16 0Z" fill="#bdfcff"/>
        <path d="M-51 -30L-16 0 0 60 -52 31Z" fill="#7cebff"/>
        <path d="M0 -66L9 -9 65 0 9 8 0 70 -9 8 -70 0 -9 -9Z" fill="#fff"/>
      </svg>
    </div>}
    {c.id==='speedwagon' && <div className="spw-mic" aria-hidden>
      <div className="spw-rays"/>
      <div className="spw-shout">听我说！</div>
      <div className="spw-voice">{Array.from({length:61},(_,i)=><i key={i} style={{animationDelay:-i*.035+'s',height:28+Math.cos(i*4.81)*14+'px'}}/>)}</div>
    </div>}
    <div className="caster-tag" aria-hidden style={{'--cast-color':c.cardTint,'--cast-paint':c.accentColor} as CSSProperties}>
      <div className="cast-cut"><div>
        {second&&<img src={second} alt=""/>}
        <img className="cast-front" src={getSvgUrl(c.id==='kars'?c.altSvgId:c.svgId)} alt=""/>
      </div></div>
      <span>{c.name}　★　{c.stand?.enName ?? c.tarotName}</span>
    </div>
  </>
}
