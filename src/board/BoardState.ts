import type { Stroke, TextObject, LatexObject, ShapeObject, Page } from './types'

export class BoardState {
  private pages: Page[] = []

  constructor() {
    this.pages.push({
      id: crypto.randomUUID(),
      pageNumber: 1,
      gridType: 'grid',
      strokes: [],
      texts: [],
      latexObjects: [],
      shapes: [],
    })
  }

  getPages(): Page[] {
    return this.pages
  }

  getPage(id: string): Page | undefined {
    return this.pages.find(p => p.id === id)
  }

  addPage(): Page | null {
    if (this.pages.length >= 50) return null
    const page: Page = {
      id: crypto.randomUUID(),
      pageNumber: this.pages.length + 1,
      gridType: 'grid',
      strokes: [],
      texts: [],
      latexObjects: [],
      shapes: [],
    }
    this.pages.push(page)
    return page
  }

  // ── Strokes ──
  addStroke(pageId: string, stroke: Stroke): void {
    this.getPage(pageId)?.strokes.push(stroke)
  }

  removeStroke(pageId: string, id: string): void {
    const page = this.getPage(pageId)
    if (page) page.strokes = page.strokes.filter(s => s.id !== id)
  }

  // ── Text ──
  addText(pageId: string, obj: TextObject): void {
    this.getPage(pageId)?.texts.push(obj)
  }

  removeText(pageId: string, id: string): void {
    const page = this.getPage(pageId)
    if (page) page.texts = page.texts.filter(t => t.id !== id)
  }

  updateTextPosition(pageId: string, id: string, x: number, y: number): void {
    const t = this.getPage(pageId)?.texts.find(t => t.id === id)
    if (t) { t.x = x; t.y = y }
  }

  // ── LaTeX ──
  addLatex(pageId: string, obj: LatexObject): void {
    this.getPage(pageId)?.latexObjects.push(obj)
  }

  removeLatex(pageId: string, id: string): void {
    const page = this.getPage(pageId)
    if (page) page.latexObjects = page.latexObjects.filter(o => o.id !== id)
  }

  updateLatexPosition(pageId: string, id: string, x: number, y: number): void {
    const o = this.getPage(pageId)?.latexObjects.find(o => o.id === id)
    if (o) { o.x = x; o.y = y }
  }

  // ── Shapes ──
  addShape(pageId: string, shape: ShapeObject): void {
    this.getPage(pageId)?.shapes.push(shape)
  }

  removeShape(pageId: string, id: string): void {
    const page = this.getPage(pageId)
    if (page) page.shapes = page.shapes.filter(s => s.id !== id)
  }

  updateShapePosition(pageId: string, id: string, dx: number, dy: number): void {
    const shape = this.getPage(pageId)?.shapes.find(s => s.id === id)
    if (!shape) return
    switch (shape.shapeType) {
      case 'line': {
        const p = shape.params as import('./types').LineParams
        p.x1 += dx; p.y1 += dy; p.x2 += dx; p.y2 += dy
        break
      }
      case 'circle': {
        const p = shape.params as import('./types').CircleParams
        p.cx += dx; p.cy += dy
        break
      }
      case 'rect': {
        const p = shape.params as import('./types').RectParams
        p.x += dx; p.y += dy
        break
      }
    }
  }
}
