import type { Stroke, TextObject, LatexObject, ShapeObject, GraphObject, AnnotationObject, ImageObject, StickerObject, GifObject, NotebookObject, Page } from './types'

interface Action {
  doIt: () => void
  undoIt: () => void
}

interface PageHistory {
  undoStack: Action[]
  redoStack: Action[]
}

const MAX_UNDO = 50

export class BoardState {
  private pages: Page[] = []
  private history = new Map<string, PageHistory>()
  private _skipPush = false

  constructor() {
    const page: Page = {
      id: crypto.randomUUID(),
      pageNumber: 1,
      gridType: 'grid',
      strokes: [],
      texts: [],
      latexObjects: [],
      shapes: [],
      graphs: [],
      annotations: [],
      images: [],
      voiceNotes: [],
      stickers: [],
      frames: [],
      gifs: [],
      notebooks: [],
    }
    this.pages.push(page)
    this.history.set(page.id, { undoStack: [], redoStack: [] })
  }

  private getHistory(pageId: string): PageHistory {
    let h = this.history.get(pageId)
    if (!h) {
      h = { undoStack: [], redoStack: [] }
      this.history.set(pageId, h)
    }
    return h
  }

  private pushAction(pageId: string, action: Action): void {
    if (this._skipPush) return
    const h = this.getHistory(pageId)
    h.undoStack.push(action)
    if (h.undoStack.length > MAX_UNDO) h.undoStack.shift()
    h.redoStack.length = 0 // clear redo on new action
  }

  canUndo(pageId: string): boolean {
    return (this.history.get(pageId)?.undoStack.length ?? 0) > 0
  }

  canRedo(pageId: string): boolean {
    return (this.history.get(pageId)?.redoStack.length ?? 0) > 0
  }

  undo(pageId: string): boolean {
    const h = this.getHistory(pageId)
    const action = h.undoStack.pop()
    if (!action) return false
    this._skipPush = true
    action.undoIt()
    this._skipPush = false
    h.redoStack.push(action)
    return true
  }

  redo(pageId: string): boolean {
    const h = this.getHistory(pageId)
    const action = h.redoStack.pop()
    if (!action) return false
    this._skipPush = true
    action.doIt()
    this._skipPush = false
    h.undoStack.push(action)
    return true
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
      graphs: [],
      annotations: [],
      images: [],
      voiceNotes: [],
      stickers: [],
      frames: [],
      gifs: [],
      notebooks: [],
    }
    this.pages.push(page)
    this.history.set(page.id, { undoStack: [], redoStack: [] })
    return page
  }

  // ── Strokes ──
  addStroke(pageId: string, stroke: Stroke, skipUndo = false): void {
    const page = this.getPage(pageId)
    if (!page) return
    page.strokes.push(stroke)
    if (!skipUndo) {
      this.pushAction(pageId, {
        doIt: () => { page.strokes.push(stroke) },
        undoIt: () => { page.strokes = page.strokes.filter(s => s.id !== stroke.id) },
      })
    }
  }

  removeStroke(pageId: string, id: string): void {
    const page = this.getPage(pageId)
    if (!page) return
    const stroke = page.strokes.find(s => s.id === id)
    if (!stroke) return
    page.strokes = page.strokes.filter(s => s.id !== id)
    this.pushAction(pageId, {
      doIt: () => { page.strokes = page.strokes.filter(s => s.id !== id) },
      undoIt: () => { page.strokes.push(stroke) },
    })
  }

  // ── Text ──
  addText(pageId: string, obj: TextObject, skipUndo = false): void {
    const page = this.getPage(pageId)
    if (!page) return
    page.texts.push(obj)
    if (!skipUndo) {
      this.pushAction(pageId, {
        doIt: () => { page.texts.push(obj) },
        undoIt: () => { page.texts = page.texts.filter(t => t.id !== obj.id) },
      })
    }
  }

  removeText(pageId: string, id: string): void {
    const page = this.getPage(pageId)
    if (!page) return
    const obj = page.texts.find(t => t.id === id)
    if (!obj) return
    page.texts = page.texts.filter(t => t.id !== id)
    this.pushAction(pageId, {
      doIt: () => { page.texts = page.texts.filter(t => t.id !== id) },
      undoIt: () => { page.texts.push(obj) },
    })
  }

  updateTextPosition(pageId: string, id: string, x: number, y: number): void {
    const t = this.getPage(pageId)?.texts.find(t => t.id === id)
    if (t) { t.x = x; t.y = y }
  }

  updateTextContent(pageId: string, id: string, newText: string): void {
    const t = this.getPage(pageId)?.texts.find(t => t.id === id)
    if (t) { t.text = newText }
  }

  // ── LaTeX ──
  addLatex(pageId: string, obj: LatexObject, skipUndo = false): void {
    const page = this.getPage(pageId)
    if (!page) return
    page.latexObjects.push(obj)
    if (!skipUndo) {
      this.pushAction(pageId, {
        doIt: () => { page.latexObjects.push(obj) },
        undoIt: () => { page.latexObjects = page.latexObjects.filter(o => o.id !== obj.id) },
      })
    }
  }

  removeLatex(pageId: string, id: string): void {
    const page = this.getPage(pageId)
    if (!page) return
    const obj = page.latexObjects.find(o => o.id === id)
    if (!obj) return
    page.latexObjects = page.latexObjects.filter(o => o.id !== id)
    this.pushAction(pageId, {
      doIt: () => { page.latexObjects = page.latexObjects.filter(o => o.id !== id) },
      undoIt: () => { page.latexObjects.push(obj) },
    })
  }

  updateLatexPosition(pageId: string, id: string, x: number, y: number): void {
    const o = this.getPage(pageId)?.latexObjects.find(o => o.id === id)
    if (o) { o.x = x; o.y = y }
  }

  // ── Shapes ──
  addShape(pageId: string, shape: ShapeObject, skipUndo = false): void {
    const page = this.getPage(pageId)
    if (!page) return
    page.shapes.push(shape)
    if (!skipUndo) {
      this.pushAction(pageId, {
        doIt: () => { page.shapes.push(shape) },
        undoIt: () => { page.shapes = page.shapes.filter(s => s.id !== shape.id) },
      })
    }
  }

  removeShape(pageId: string, id: string): void {
    const page = this.getPage(pageId)
    if (!page) return
    const shape = page.shapes.find(s => s.id === id)
    if (!shape) return
    page.shapes = page.shapes.filter(s => s.id !== id)
    this.pushAction(pageId, {
      doIt: () => { page.shapes = page.shapes.filter(s => s.id !== id) },
      undoIt: () => { page.shapes.push(shape) },
    })
  }

  setGridType(pageId: string, gridType: 'grid' | 'blank'): void {
    const page = this.getPage(pageId)
    if (page) page.gridType = gridType
  }

  duplicatePage(pageId: string): Page | null {
    const src = this.getPage(pageId)
    if (!src || this.pages.length >= 50) return null
    const page: Page = {
      id: crypto.randomUUID(),
      pageNumber: this.pages.length + 1,
      gridType: src.gridType,
      strokes: src.strokes.map(s => ({ ...s, id: crypto.randomUUID() })),
      texts: src.texts.map(t => ({ ...t, id: crypto.randomUUID() })),
      latexObjects: src.latexObjects.map(o => ({ ...o, id: crypto.randomUUID() })),
      shapes: src.shapes.map(s => ({ ...s, id: crypto.randomUUID(), params: { ...s.params } })),
      graphs: src.graphs.map(g => ({ ...g, id: crypto.randomUUID() })),
      annotations: src.annotations.map(a => ({ ...a, id: crypto.randomUUID() })),
      images: src.images.map(i => ({ ...i, id: crypto.randomUUID() })),
      voiceNotes: src.voiceNotes.map(v => ({ ...v, id: crypto.randomUUID() })),
      stickers: src.stickers.map(s => ({ ...s, id: crypto.randomUUID() })),
      frames: src.frames.map(f => ({ ...f, id: crypto.randomUUID() })),
      gifs: src.gifs.map(g => ({ ...g, id: crypto.randomUUID() })),
      notebooks: src.notebooks.map(n => ({ ...n, id: crypto.randomUUID() })),
    }
    this.pages.push(page)
    this.history.set(page.id, { undoStack: [], redoStack: [] })
    return page
  }

  clearPage(pageId: string): void {
    const page = this.getPage(pageId)
    if (!page) return
    page.strokes = []
    page.texts = []
    page.latexObjects = []
    page.shapes = []
    page.graphs = []
    page.annotations = []
    page.images = []
    page.voiceNotes = []
    page.stickers = []
    page.frames = []
    page.gifs = []
    page.notebooks = []
    this.history.set(pageId, { undoStack: [], redoStack: [] })
  }

  deletePage(pageId: string): boolean {
    if (this.pages.length <= 1) return false
    this.pages = this.pages.filter(p => p.id !== pageId)
    this.history.delete(pageId)
    this.pages.forEach((p, i) => { p.pageNumber = i + 1 })
    return true
  }

  serialize(): { pages: Page[] } {
    return {
      pages: this.pages.map(p => ({
        id: p.id,
        pageNumber: p.pageNumber,
        gridType: p.gridType,
        strokes: p.strokes,
        texts: p.texts,
        latexObjects: p.latexObjects,
        shapes: p.shapes,
        graphs: p.graphs,
        annotations: p.annotations,
        images: p.images,
        voiceNotes: p.voiceNotes,
        stickers: p.stickers,
        frames: p.frames,
        gifs: p.gifs,
        notebooks: p.notebooks,
      })),
    }
  }

  deserialize(data: { pages: Page[] }): void {
    this.pages = data.pages.map(p => ({
      id: p.id,
      pageNumber: p.pageNumber,
      gridType: p.gridType,
      strokes: p.strokes ?? [],
      texts: p.texts ?? [],
      latexObjects: p.latexObjects ?? [],
      shapes: p.shapes ?? [],
      graphs: p.graphs ?? [],
      annotations: p.annotations ?? [],
      images: p.images ?? [],
      voiceNotes: p.voiceNotes ?? [],
      stickers: p.stickers ?? [],
      frames: p.frames ?? [],
      gifs: p.gifs ?? [],
      notebooks: (p as Page).notebooks ?? [],
    }))
    this.history.clear()
    for (const p of this.pages) {
      this.history.set(p.id, { undoStack: [], redoStack: [] })
    }
  }

  updateShapePosition(pageId: string, id: string, dx: number, dy: number): void {
    const shape = this.getPage(pageId)?.shapes.find(s => s.id === id)
    if (!shape) return
    switch (shape.shapeType) {
      case 'line':
      case 'arrow': {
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

  // ── Graphs ──
  addGraph(pageId: string, graph: GraphObject, skipUndo = false): void {
    const page = this.getPage(pageId)
    if (!page) return
    page.graphs.push(graph)
    if (!skipUndo) {
      this.pushAction(pageId, {
        doIt: () => { page.graphs.push(graph) },
        undoIt: () => { page.graphs = page.graphs.filter(g => g.id !== graph.id) },
      })
    }
  }

  removeGraph(pageId: string, id: string): void {
    const page = this.getPage(pageId)
    if (!page) return
    const g = page.graphs.find(g => g.id === id)
    if (!g) return
    page.graphs = page.graphs.filter(g => g.id !== id)
    this.pushAction(pageId, {
      doIt: () => { page.graphs = page.graphs.filter(g => g.id !== id) },
      undoIt: () => { page.graphs.push(g) },
    })
  }

  // ── Annotations ──
  addAnnotation(pageId: string, ann: AnnotationObject, skipUndo = false): void {
    const page = this.getPage(pageId)
    if (!page) return
    page.annotations.push(ann)
    if (!skipUndo) {
      this.pushAction(pageId, {
        doIt: () => { page.annotations.push(ann) },
        undoIt: () => { page.annotations = page.annotations.filter(a => a.id !== ann.id) },
      })
    }
  }

  removeAnnotation(pageId: string, id: string): void {
    const page = this.getPage(pageId)
    if (!page) return
    const ann = page.annotations.find(a => a.id === id)
    if (!ann) return
    page.annotations = page.annotations.filter(a => a.id !== id)
    this.pushAction(pageId, {
      doIt: () => { page.annotations = page.annotations.filter(a => a.id !== id) },
      undoIt: () => { page.annotations.push(ann) },
    })
  }

  // ── Images ──
  addImage(pageId: string, img: ImageObject, skipUndo = false): void {
    const page = this.getPage(pageId)
    if (!page) return
    page.images.push(img)
    if (!skipUndo) {
      this.pushAction(pageId, {
        doIt: () => { page.images.push(img) },
        undoIt: () => { page.images = page.images.filter(i => i.id !== img.id) },
      })
    }
  }

  removeImage(pageId: string, id: string): void {
    const page = this.getPage(pageId)
    if (!page) return
    const img = page.images.find(i => i.id === id)
    if (!img) return
    page.images = page.images.filter(i => i.id !== id)
    this.pushAction(pageId, {
      doIt: () => { page.images = page.images.filter(i => i.id !== id) },
      undoIt: () => { page.images.push(img) },
    })
  }

  updateImagePosition(pageId: string, id: string, x: number, y: number): void {
    const i = this.getPage(pageId)?.images.find(i => i.id === id)
    if (i) { i.x = x; i.y = y }
  }

  // ── Stickers ──
  addSticker(pageId: string, sticker: StickerObject, skipUndo = false): void {
    const page = this.getPage(pageId)
    if (!page) return
    page.stickers.push(sticker)
    if (!skipUndo) {
      this.pushAction(pageId, {
        doIt: () => { page.stickers.push(sticker) },
        undoIt: () => { page.stickers = page.stickers.filter(s => s.id !== sticker.id) },
      })
    }
  }

  removeSticker(pageId: string, id: string): void {
    const page = this.getPage(pageId)
    if (!page) return
    const sticker = page.stickers.find(s => s.id === id)
    if (!sticker) return
    page.stickers = page.stickers.filter(s => s.id !== id)
    this.pushAction(pageId, {
      doIt: () => { page.stickers = page.stickers.filter(s => s.id !== id) },
      undoIt: () => { page.stickers.push(sticker) },
    })
  }

  // ── GIFs (Manim) ──
  addGif(pageId: string, gif: GifObject, skipUndo = false): void {
    const page = this.getPage(pageId)
    if (!page) return
    page.gifs.push(gif)
    if (!skipUndo) {
      this.pushAction(pageId, {
        doIt: () => { page.gifs.push(gif) },
        undoIt: () => { page.gifs = page.gifs.filter(g => g.id !== gif.id) },
      })
    }
  }

  removeGif(pageId: string, id: string): void {
    const page = this.getPage(pageId)
    if (!page) return
    const gif = page.gifs.find(g => g.id === id)
    if (!gif) return
    page.gifs = page.gifs.filter(g => g.id !== id)
    this.pushAction(pageId, {
      doIt: () => { page.gifs = page.gifs.filter(g => g.id !== id) },
      undoIt: () => { page.gifs.push(gif) },
    })
  }

  updateGifPosition(pageId: string, id: string, x: number, y: number): void {
    const g = this.getPage(pageId)?.gifs.find(g => g.id === id)
    if (g) { g.x = x; g.y = y }
  }

  // ── Notebooks ──
  addNotebook(pageId: string, nb: NotebookObject, skipUndo = false): void {
    const page = this.getPage(pageId)
    if (!page) return
    page.notebooks.push(nb)
    if (!skipUndo) {
      this.pushAction(pageId, {
        doIt: () => { page.notebooks.push(nb) },
        undoIt: () => { page.notebooks = page.notebooks.filter(n => n.id !== nb.id) },
      })
    }
  }

  removeNotebook(pageId: string, id: string): void {
    const page = this.getPage(pageId)
    if (!page) return
    const nb = page.notebooks.find(n => n.id === id)
    if (!nb) return
    page.notebooks = page.notebooks.filter(n => n.id !== id)
    this.pushAction(pageId, {
      doIt: () => { page.notebooks = page.notebooks.filter(n => n.id !== id) },
      undoIt: () => { page.notebooks.push(nb) },
    })
  }

  updateNotebookPosition(pageId: string, id: string, x: number, y: number): void {
    const n = this.getPage(pageId)?.notebooks.find(n => n.id === id)
    if (n) { n.x = x; n.y = y }
  }
}
