export type Tool = 'pen' | 'eraser'

export interface Stroke {
  id: string
  points: number[]
  color: string
  width: number
}
