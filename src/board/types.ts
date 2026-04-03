export type Tool = 'select' | 'hand' | 'pen' | 'highlighter' | 'eraser' | 'text' | 'latex' | 'line' | 'arrow' | 'circle' | 'rect' | 'graph' | 'image' | 'annotate'
export type GridType = 'dots' | 'grid' | 'grid-lg' | 'lined' | 'millimeter' | 'isometric' | 'blank'
export type ShapeType = 'line' | 'arrow' | 'circle' | 'rect'

export interface Stroke {
  id: string
  points: number[]
  color: string
  width: number
  isHighlighter?: boolean
  pressurePoints?: number[]
}

export interface TextObject {
  id: string
  text: string
  x: number
  y: number
  fontSize: number
  color: string
  fontFamily: string
  fontWeight?: 'normal' | 'bold'
  fontStyle?: 'normal' | 'italic'
  textDecoration?: '' | 'underline'
  zIndex?: number
  locked?: boolean
}

export interface LatexObject {
  id: string
  latex: string
  x: number
  y: number
  scale?: number
  zIndex?: number
  locked?: boolean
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
  lineDash?: number[]
  fill?: string
  zIndex?: number
  locked?: boolean
}

export interface GraphObject {
  id: string
  expression: string
  xMin: number
  xMax: number
  yMin: number
  yMax: number
  x: number
  y: number
  width: number
  height: number
  color: string
  showAxes: boolean
  showGrid: boolean
}

export interface AnnotationObject {
  id: string
  type: 'check' | 'cross' | 'question' | 'star' | 'warning'
  x: number
  y: number
  size: number
}

export interface ImageObject {
  id: string
  dataUrl: string
  x: number
  y: number
  width: number
  height: number
}

export interface StickerObject {
  id: string
  emoji: string
  x: number
  y: number
  size: number
}

export interface FrameObject {
  id: string
  frameType: 'important' | 'note' | 'tip' | 'warning'
  x: number
  y: number
  width: number
  height: number
  text: string
}

export interface GifObject {
  id: string
  gifUrl: string
  x: number
  y: number
  width: number
  height: number
}

// TODO: Add multi-page support to NotebookObject
// NotebookObject.pages: NotebookPage[] — each page has its own strokes/texts/latex
// Mini page panel at bottom of notebook (1 2 3 +), content clipped to notebook bounds
export interface NotebookObject {
  id: string
  x: number
  y: number
  width: number
  height: number
  background: 'grid' | 'lined' | 'blank'
}

export interface RulerObject {
  id: string
  x: number
  y: number
  width: number
  rotation: number
  type: 'ruler' | 'protractor'
}

export interface StickyNoteObject {
  id: string
  x: number
  y: number
  width: number
  height: number
  text: string
  color: string
}

export interface ConnectorObject {
  id: string
  fromId: string
  toId: string
  color: string
  width: number
  label?: string
  style?: 'solid' | 'dashed' | 'dotted'
  arrowHead?: boolean
}

export type FlowchartBlockType = 'process' | 'condition' | 'terminal' | 'io' | 'comment'

export interface FlowchartBlock {
  id: string
  blockType: FlowchartBlockType
  text: string
  x: number
  y: number
  width: number
  height: number
  color: string
}

export interface VoiceNote {
  id: string
  x: number
  y: number
  audioDataUrl: string
  duration: number
  label?: string
}

export interface TableObject {
  id: string
  x: number
  y: number
  rows: number
  cols: number
  cells: string[][]
  width: number
  height: number
  color: string
}

export interface Page {
  id: string
  pageNumber: number
  gridType: GridType
  strokes: Stroke[]
  texts: TextObject[]
  latexObjects: LatexObject[]
  shapes: ShapeObject[]
  graphs: GraphObject[]
  annotations: AnnotationObject[]
  images: ImageObject[]
  voiceNotes: VoiceNote[]
  stickers: StickerObject[]
  frames: FrameObject[]
  gifs: GifObject[]
  notebooks: NotebookObject[]
  rulers: RulerObject[]
  stickyNotes: StickyNoteObject[]
  connectors: ConnectorObject[]
  flowchartBlocks: FlowchartBlock[]
  tables: TableObject[]
  backgroundImage?: string
  pageBackgroundColor?: string
}
