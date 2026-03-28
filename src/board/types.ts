export type Tool = 'pen' | 'eraser'
export type GridType = 'grid' | 'blank'

export interface Stroke {
  id: string
  points: number[]
  color: string
  width: number
}

export interface Page {
  id: string
  pageNumber: number
  gridType: GridType
  strokes: Stroke[]
}
