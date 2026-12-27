import type { CSSProperties } from 'react'
import type { CharacterEntry } from '../data/characters'
import './ability-stage.css'

export type Cue = { count: number; start: number; quick: boolean }
type StageProps = {
  character: CharacterEntry
  mode: 'user' | 'duo' | 'stand'
  portrait?: string
  support?: string
  cue: Cue
  sand: boolean
  chariot: boolean
}

const line = (n:number) => Array.from({length:n}, (_,i)=>i)
const variables = (props:Record<string,string|number>) => props as CSSProperties
const shards = ['0 0, 54% 0','54% 0,100% 0','100% 0,100% 42%','100% 42%,100% 100%',
  '100% 100%,47% 100%','47% 100%,0 100%','0 100%,0 58%','0 58%,0 0']
const waveNames: Record<string,string> = {
  joseph_p2:'你的下一句话是…', lisalisa:'波纹围巾', jonathan:'绯红波纹疾走',
  zeppeli:'メメタァ', tonpetty:'宿命之眼', caesar:'泡沫阵'
}

export function AbilityStage({character:c,mode,portrait,support,cue,sand,chariot}:StageProps) {
  const id=c.id
  const active=cue.count>0
  const repeat = active && (id==='josuke_p4' || id==='okuyasu')
  const figures = <>
    {support && mode!=='user' && <img src={support} alt={c.stand?.name ?? c.altFormLabel} className="pose-support"/>}
    {portrait && mode!=='stand' && <img src={portrait} alt={c.name} className="pose-user"/>}
  </>
  return <div className="ability-art" aria-hidden="true" key={cue.count}
    data-power={active?id:undefined} data-quick={cue.quick || undefined}
    style={variables({'--ink':c.accentColor,'--tone':c.cardTint})}>
    <div className={'pose-sheet'+(sand?' sanded':'')+(repeat?' separate':'')}>{figures}</div>
    {chariot && [-1,1].map(side=><div key={side} className="pose-sheet pose-blur" style={variables({'--d':side})}>{figures}</div>)}
    {repeat && (id==='josuke_p4' ? shards : ['inset(0 50% 0 0)','inset(0 0 0 50%)']).map((shape,i)=>{
      const angle = i*Math.PI/4 - 1.98
      return <div key={shape} className="pose-sheet pose-shard" style={variables({
        clipPath:id==='josuke_p4'?'polygon(51% 49%,'+shape+')':shape,
        '--dx':Math.cos(angle)*25+'%','--dy':Math.sin(angle)*20+'%',
        '--r':(i%2?-15:15)+'deg','--d':i?1:-1,
      })}>{figures}</div>
    })}
    {active && <InkEffect character={c} cue={cue}/>}
  </div>
}

function InkEffect({character:c,cue}:{character:CharacterEntry;cue:Cue}) {
  const id=c.id,n=cue.count, odd=Boolean(n%2)
  const level=1+(Math.min(n,6)-1)*.16
  const memory=(n-1)%c.famousScenes.length
  const wave=waveNames[id]
  return <>
    <svg viewBox="0 0 400 400" preserveAspectRatio="none" className="power-ink" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {(wave || id==='erina'|| id==='koichi') && line(4).map(i=>
        <ellipse cx="200" cy={id==='erina'?310:221} rx="140" ry={id==='erina'?45:140}
          key={i} className="ink-rings" stroke={i%2?'#fff':id==='erina'?'#6ee8fc':c.accentColor}
          strokeDasharray={id==='caesar'?'2 15':id==='koichi'?'65 10':undefined}
          strokeWidth={i%2?5:9} style={{animationDelay:i*.19+'s'}}/>)}
      {id==='joseph_p2' && <g stroke="#552335" strokeWidth="4" fill="#fb234a">
        {line(2).map(i=><g key={i} className="ink-orbit" style={{animationDelay:i*.15+'s'}}>
          <path stroke="#fff" d="M200 197Q90 323 50 202"/><circle cx="50" cy="202" r="19"/>
          <circle cx="44" cy="197" r="4" stroke="white"/></g>)}</g>}
      {id==='lisalisa' && <g className="ink-draw">
        <path d="M-20 285 Q120 163 242 298T440 225" stroke="#081942" strokeWidth="41"/>
        <path d="M-20 285 Q120 163 242 298T440 225" stroke="#5cd4c8" strokeWidth="26"/></g>}
      {id==='tonpetty' && <g className="ink-pop" stroke="#301041" strokeWidth="5">
        <path d="M85 218 Q200 87 315 218 Q200 339 85 218Z" fill="#fff7bf"/>
        <circle cx="200" cy="217" r="52" fill="#ee8b1a"/><circle cx="200" cy="217" r="28" fill="#301041"/>
        <circle cx="184" cy="201" r="10" fill="white" stroke="none"/></g>}
      {id==='zeppeli' && <g className="ink-draw" stroke="#fff" strokeWidth="6">
        {line(8).map(i=><path key={i} transform={'rotate('+45*i+' 200 220)'} d="M200 200L233 155 212 162 234 107 212 116 234 43"/>)}</g>}
      {(id==='jonathan'||id==='kira_p4'||id==='josuke_p4') && <g className="ink-burst">
        {line(22).map(i=><path key={i} d={'M195 130L200 '+(i%3*25-53)+'L209 119 200 146Z'} transform={'rotate('+360*i/22+' 200 200)'}
          fill={i%2?'#fff':id==='jonathan'?'#f83121':c.cardTint} stroke="#211129" strokeWidth="2"/>)}</g>}
      {id==='okuyasu' && <path className="ink-cut" d="M141 -30L256 -30 217 105 248 128 196 215 241 192 177 429 159 296 132 309 178 173 147 189Z" fill="#190d35" stroke="white" strokeWidth="6"/>}
      {id==='keicho' && line(3).map(j=><g key={j}>
        {line(5).map(i=><g key={i} transform={'translate('+(30+i*78+j*9)+' '+(266+j*48)+')'}>
          <path className="ink-trace" d={'M6 -10 L'+(319-i*156)+' -300'} stroke="#fff57c" strokeWidth="4" style={{animationDelay:(j*.21+i*.06)+'s'}}/>
          <g stroke="#111627" strokeWidth="3" fill="#778947">
            <path d="M-10 -7H7L16 6 9 8 3 3 5 14 14 28H5L-3 18 -11 28H-19L-10 12Z"/>
            <path d="M-6 -6L11 -24M0 -1L18 -20" strokeWidth="5"/>
            <path d="M-11 -8Q-16 -20 0 -18Q9 -15 6 -7Z"/></g>
        </g>)}</g>)}
      {id==='tamami' && <g className="ink-lock" stroke="#27112e" strokeWidth="5">
        <path d={odd?'M157 269V221A43 43 0 0 1 243 221V269':'M157 269V190A43 43 0 0 1 243 190V206'} strokeWidth="23"/>
        <path d={odd?'M157 269V221A43 43 0 0 1 243 221V269':'M157 269V190A43 43 0 0 1 243 190V206'} stroke="#eeeaf7" strokeWidth="13"/>
        <path fill={odd?'#ffbd45':'#6dfeb1'} d="M200 262C97 187 93 339 200 376C307 339 303 187 200 262Z"/>
        <path fill="#301038" d="M194 307a13 13 0 1 1 12 0l9 27h-30Z"/></g>}
      {id==='jotaro_p4' && <g className="ink-time" stroke="#fff9e0" strokeWidth="5">
        <circle cx="200" cy="200" r="161" fill="#14203866"/>
        {line(12).map(i=><path key={i} d="M200 42V63" transform={'rotate('+30*i+' 200 200)'}/>)}
        <path className="ink-hand" d="M200 69V200L123 239" strokeWidth="10"/><circle cx="200" cy="200" r="9" fill="#ffa12e"/></g>}

      {(id==='yukako'||id==='bruford'||id==='holly') && [-1,1].map(side=>
        <g key={side} transform={side<0?'translate(400) scale(-1 1)':undefined}>
          {line(id==='holly'?2:10).map(i=><path key={i} className="ink-vine"
            style={{animationDelay:i*.035+'s'}}
            d={'M-40 '+(430-i*10)+'C'+(360-i*17)+' 324 -100 280 '+(60+i*6)+' 172 S-10 47 138 -39'}
            stroke={id==='holly'?'#185336':i%2?'#151123':'#453173'} strokeWidth={i%2?4:12}/>)}
          {id==='holly' && line(4).map(i=><g key={i} transform={'translate('+(54+26*Math.sin(i*4))+' '+(322-81*i)+')'}>
            <g className="ink-bloom" style={{animationDelay:i*.17+'s'}}>
              {line(6).map(j=><ellipse key={j} cx="0" cy="-13" rx="11" ry="16" fill="#ff9ccc" stroke="#46143e" strokeWidth="2" transform={'rotate('+60*j+')'}/>)}
              <circle r="11" fill="#ffdb4e"/></g></g>)}
        </g>)}
      {id==='bruford' && <g className="ink-sword" stroke="#210e30" strokeWidth="5">
        <path d="M191 317V60L200 4 210 60V317Z" fill="white"/><path d="M200 318V65" stroke="#80c6ff"/>
        <path fill="#f7c547" d="M143 300H257V319H211V393H189V319H143Z"/></g>}
      {id==='tarkus' && [-1,1].map(k=>
        <g key={k} transform={'rotate('+k*19+' 200 237)'}>
          {[-1,1].map(side=><g key={side} className={odd?'ink-tight':'ink-broken'} style={variables({'--d':side})}>
            {line(10).map(i=><rect key={i} x={183+side*(i*24+14)} y={i%2?227:231} width="35" height={i%2?20:12} rx="6" stroke={i%2?'#c6c3dc':'#514666'} strokeWidth="8"/>)}</g>)}
        </g>)}
      {id==='santana' && <g className="ink-vent" fill="#291e34" stroke="#a7a3c4" strokeWidth="4">
        {line(9).map(i=><rect key={i} x="56" y={18+i*42} width="288" height="31" rx="4"/>)}</g>}
      {id==='empress' && <g transform={'translate(200 263) scale('+level+')'}>
        <g className="ink-bloom" fill="#c62a67" stroke="#270e25" strokeWidth="4">
          <path d="M-75 12Q-83 -75 0 -31Q84 -75 75 12 Q0 102 -75 12Z"/>
          <path d="M-66 0 Q0 9 66 0Q0 65 -66 0Z" fill="#250e30"/>
          {line(6).map(i=><path key={i} fill="#fff6d3" d={'M'+(i*18-54)+' 3l8 17 10 -17Z'}/>)}
        </g></g>}
    </svg>
    {(id==='erina'||id==='shigechi') && line(16).map(i=>{
      const a=i*Math.PI/8
      return <i key={i} className={id==='erina'?'ink-petal':'ink-coin'} style={variables({
        '--dx':Math.cos(a)*47+'cqw','--dy':Math.sin(a)*45+'cqh', animationDelay:i*.04+'s'
      })}>{id==='shigechi'?'¥':''}</i>
    })}
    {(id==='rohan'||id==='suzi_q') && <div className="ink-page">
      {id==='rohan'?<><b>HEAVEN’S DOOR　/　0{memory+1}</b><strong>{c.famousScenes[memory]}</strong></>:
        <><b>POST CARD　/　{['VENEZIA','NEW YORK','TOKYO'][(n-1)%3]}</b><strong>To Joseph　♥</strong></>}
    </div>}
    {id==='kira_p4' && !cue.quick && <span className="ink-timer">{['3','2','1'].map((x,i)=>
      <b key={x} style={{animationDelay:i*.55+'s'}}>{x}</b>)}</span>}
    {(wave || !['rohan','suzi_q','tarkus','holly','erina','santana'].includes(id)) &&
      <strong className="ink-caption">{wave || ({
        koichi:odd?'相信我！':'回音', tamami:odd?'上锁':'开锁', empress:'女帝 × '+Math.min(n,6),
        shigechi:'¥ '+(n*50).toLocaleString(), kira_p4:'ドォォン', josuke_p4:'复原！',
      } as Record<string,string>)[id] || c.katakana}</strong>}
  </>
}
