// All effects share a square 1000-unit action area. The four edges include
// the additional visible area of a landscape / portrait viewport.
export interface Frame {
  ctx: CanvasRenderingContext2D
  id: string
  origin?: {u:number;v:number}
  t: number
  duration: number
  count: number
  quick: boolean
  memory: string
  barrel?: HTMLImageElement
  food?: HTMLImageElement
  spirit?: HTMLImageElement
  pass: 'back' | 'front'
  left: number
  right: number
  top: number
  bottom: number
}
