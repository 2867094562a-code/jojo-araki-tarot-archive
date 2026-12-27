import type { CSSProperties } from 'react'
import type { CharacterEntry } from '../data/characters'
import './ability-stage.css'

export type Cue = { count: number; start: number; quick: boolean; origin?: {u:number;v:number} }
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
const waveNames: Record<string,string> = {
  joseph_p2:'你的下一句话是…', lisalisa:'波纹围巾', caesar:'泡沫阵'
}

export function AbilityStage({character:c,mode,portrait,support,cue,sand,chariot}:StageProps) {
  const id=c.id
  const active=cue.count>0
  const figures = <>
    {support && mode!=='user' && <img src={support} alt={c.stand?.name ?? c.altFormLabel} className="pose-support"/>}
    {portrait && mode!=='stand' && <img src={portrait} alt={c.name} className="pose-user"/>}
  </>
  return <div className="ability-art" aria-hidden="true" key={cue.count}
    data-power={active?id:undefined} data-quick={cue.quick || undefined}
    style={variables({'--ink':c.accentColor,'--tone':c.cardTint})}>
    <div className={'pose-sheet'+(sand?' sanded':'')}>{figures}</div>
    {chariot && [-1,1].map(side=><div key={side} className="pose-sheet pose-blur" style={variables({'--d':side})}>{figures}</div>)}
    {active && c.part===2 && <InkEffect character={c} cue={cue}/>}
  </div>
}

function InkEffect({character:c,cue}:{character:CharacterEntry;cue:Cue}) {
  const id=c.id,n=cue.count
  const wave=waveNames[id]
  return <>
    <svg viewBox="0 0 400 400" preserveAspectRatio="none" className="power-ink" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {wave && line(4).map(i=>
        <ellipse cx="200" cy="221" rx="140" ry="140"
          key={i} className="ink-rings" stroke={i%2?'#fff':c.accentColor}
          strokeDasharray={id==='caesar'?'2 15':undefined}
          strokeWidth={i%2?5:9} style={{animationDelay:i*.19+'s'}}/>)}
      {id==='joseph_p2' && <g stroke="#552335" strokeWidth="4" fill="#fb234a">
        {line(2).map(i=><g key={i} className="ink-orbit" style={{animationDelay:i*.15+'s'}}>
          <path stroke="#fff" d="M200 197Q90 323 50 202"/><circle cx="50" cy="202" r="19"/>
          <circle cx="44" cy="197" r="4" stroke="white"/></g>)}</g>}
      {id==='lisalisa' && <g className="ink-draw">
        <path d="M-20 285 Q120 163 242 298T440 225" stroke="#081942" strokeWidth="41"/>
        <path d="M-20 285 Q120 163 242 298T440 225" stroke="#5cd4c8" strokeWidth="26"/></g>}
      {id==='santana' && <g className="ink-vent" fill="#291e34" stroke="#a7a3c4" strokeWidth="4">
        {line(9).map(i=><rect key={i} x="56" y={18+i*42} width="288" height="31" rx="4"/>)}</g>}
    </svg>
    {id==='suzi_q' && <div className="ink-page">
        <><b>POST CARD　/　{['VENEZIA','NEW YORK','TOKYO'][(n-1)%3]}</b><strong>To Joseph　♥</strong></>
    </div>}
    {wave && <strong className="ink-caption">{wave}</strong>}
  </>
}
