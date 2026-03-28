export type Tool = 'select' | 'pen' | 'eraser' | 'text' | 'latex' | 'line' | 'circle' | 'rect'
export type GridType = 'grid' | 'blank'
export type ShapeType = 'line' | 'circle' | 'rect'

export interface Stroke {
  id: string
  points: number[]
  color: string
  width: number
}

export interface TextObject {
  id: string
  text: string
  x: number
  y: number
  fontSize: number
  color: string
}

export interface LatexObject {
  id: string
  latex: string
  x: number
  y: number
  imageDataUrl: string
  imageWidth: number
  imageHeight: number
}

export interface LineParams { x1: number; y1: number; x2: number; y2: number }
export interface CircleParams { cx: number; cy: number; radius: number }
export interface RectParams { x: number; y: number; w: number; h: number }

export type ShapeParams = LineParams | CircleParams | RectParams

export interface ShapeObject {
  id: string
  shapeType: ShapeType
  params: ShapeParams
  color: string
  width: number
}

export interface Page {
  id: string
  pageNumber: number
  gridType: GridType
  strokes: Stroke[]
  texts: TextObject[]
  latexObjects: LatexObject[]
  shapes: ShapeObject[]
}
