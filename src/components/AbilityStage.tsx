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

const variables = (props:Record<string,string|number>) => props as CSSProperties
export function AbilityStage({character:c,mode,portrait,support,cue,sand,chariot}:StageProps) {
  const id=c.id
  const active=cue.count>0
  const figures = <>
    {support && mode!=='user' && <img src={support} alt={c.stand?.name ?? c.altFormLabel} className="pose-support"/>}
    {portrait && mode!=='stand' && <img src={portrait} alt={c.name} className="pose-user"/>}
  </>
  return <div className="ability-art" aria-hidden="true" key={cue.count}
    data-power={active?id:undefined} data-quick={cue.quick || undefined}>
    <div className={'pose-sheet'+(sand?' sanded':'')}>{figures}</div>
    {chariot && [-1,1].map(side=><div key={side} className="pose-sheet pose-blur" style={variables({'--d':side})}>{figures}</div>)}
  </div>
}
