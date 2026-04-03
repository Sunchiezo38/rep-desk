import type { Stroke, TextObject, LatexObject, ShapeObject, GraphObject, AnnotationObject, ImageObject, StickerObject, GifObject, NotebookObject, RulerObject, StickyNoteObject, ConnectorObject, FlowchartBlock, VoiceNote, FrameObject, TableObject, Page } from './types'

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
      gridType: 'dots',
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
      rulers: [],
      stickyNotes: [],
      connectors: [],
      flowchartBlocks: [],
      tables: [],
      backgroundImage: undefined,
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

  private runUpdate(pageId: string, apply: () => void, revert: () => void): void {
    apply()
    this.pushAction(pageId, {
      doIt: apply,
      undoIt: revert,
    })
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
      gridType: 'dots',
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
      rulers: [],
      stickyNotes: [],
      connectors: [],
      flowchartBlocks: [],
      tables: [],
      backgroundImage: undefined,
    }
    this.pages.push(page)
    this.history.set(page.id, { undoStack: [], redoStack: [] })
    return page
  }

  // ── Background Image (homework checker) ──
  setBackgroundImage(pageId: string, dataUrl: string | undefined): void {
    const page = this.getPage(pageId)
    if (page) page.backgroundImage = dataUrl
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
    if (!t || (t.x === x && t.y === y)) return
    const prev = { x: t.x, y: t.y }
    this.runUpdate(pageId, () => { t.x = x; t.y = y }, () => { t.x = prev.x; t.y = prev.y })
  }

  updateTextContent(pageId: string, id: string, newText: string): void {
    const t = this.getPage(pageId)?.texts.find(t => t.id === id)
    if (!t || t.text === newText) return
    const prev = t.text
    this.runUpdate(pageId, () => { t.text = newText }, () => { t.text = prev })
  }

  updateTextFontSize(pageId: string, id: string, fontSize: number): void {
    const t = this.getPage(pageId)?.texts.find(t => t.id === id)
    if (!t || t.fontSize === fontSize) return
    const prev = t.fontSize
    this.runUpdate(pageId, () => { t.fontSize = fontSize }, () => { t.fontSize = prev })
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
    if (!o || (o.x === x && o.y === y)) return
    const prev = { x: o.x, y: o.y }
    this.runUpdate(pageId, () => { o.x = x; o.y = y }, () => { o.x = prev.x; o.y = prev.y })
  }

  updateLatexScale(pageId: string, id: string, scale: number): void {
    const o = this.getPage(pageId)?.latexObjects.find(o => o.id === id)
    if (!o || o.scale === scale) return
    const prev = o.scale
    this.runUpdate(pageId, () => { o.scale = scale }, () => { o.scale = prev })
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

  setGridType(pageId: string, gridType: import('./types').GridType): void {
    const page = this.getPage(pageId)
    if (page) page.gridType = gridType
  }

  setPageBackgroundColor(pageId: string, color: string | undefined): void {
    const page = this.getPage(pageId)
    if (page) page.pageBackgroundColor = color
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
      rulers: src.rulers.map(r => ({ ...r, id: crypto.randomUUID() })),
      stickyNotes: src.stickyNotes.map(s => ({ ...s, id: crypto.randomUUID() })),
      connectors: src.connectors.map(c => ({ ...c, id: crypto.randomUUID() })),
      flowchartBlocks: src.flowchartBlocks.map(b => ({ ...b, id: crypto.randomUUID() })),
      tables: src.tables.map(t => ({ ...t, id: crypto.randomUUID(), cells: t.cells.map(row => [...row]) })),
      backgroundImage: src.backgroundImage,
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
    page.rulers = []
    page.stickyNotes = []
    page.connectors = []
    page.flowchartBlocks = []
    page.tables = []
    page.backgroundImage = undefined
    this.history.set(pageId, { undoStack: [], redoStack: [] })
  }

  reorderPages(fromIndex: number, toIndex: number): void {
    if (fromIndex < 0 || fromIndex >= this.pages.length || toIndex < 0 || toIndex >= this.pages.length || fromIndex === toIndex) return
    const [page] = this.pages.splice(fromIndex, 1)
    this.pages.splice(toIndex, 0, page)
    this.pages.forEach((p, i) => { p.pageNumber = i + 1 })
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
        rulers: p.rulers,
        stickyNotes: p.stickyNotes,
        connectors: p.connectors,
        flowchartBlocks: p.flowchartBlocks,
        tables: p.tables,
        backgroundImage: p.backgroundImage,
        pageBackgroundColor: p.pageBackgroundColor,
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
      rulers: (p as Page).rulers ?? [],
      stickyNotes: (p as Page).stickyNotes ?? [],
      connectors: (p as Page).connectors ?? [],
      flowchartBlocks: (p as Page).flowchartBlocks ?? [],
      tables: (p as Page).tables ?? [],
      backgroundImage: (p as Page).backgroundImage,
      pageBackgroundColor: (p as Page).pageBackgroundColor,
    }))
    this.history.clear()
    for (const p of this.pages) {
      this.history.set(p.id, { undoStack: [], redoStack: [] })
    }
  }

  updateShapePosition(pageId: string, id: string, dx: number, dy: number): void {
    const shape = this.getPage(pageId)?.shapes.find(s => s.id === id)
    if (!shape) return
    const prev = JSON.parse(JSON.stringify(shape.params)) as typeof shape.params
    switch (shape.shapeType) {
      case 'line':
      case 'arrow': {
        const p = shape.params as import('./types').LineParams
        this.runUpdate(pageId, () => {
          p.x1 += dx; p.y1 += dy; p.x2 += dx; p.y2 += dy
        }, () => {
          shape.params = prev
        })
        break
      }
      case 'circle': {
        const p = shape.params as import('./types').CircleParams
        this.runUpdate(pageId, () => {
          p.cx += dx; p.cy += dy
        }, () => {
          shape.params = prev
        })
        break
      }
      case 'rect': {
        const p = shape.params as import('./types').RectParams
        this.runUpdate(pageId, () => {
          p.x += dx; p.y += dy
        }, () => {
          shape.params = prev
        })
        break
      }
    }
  }

  updateShapeSize(pageId: string, id: string, params: Partial<import('./types').LineParams> | Partial<import('./types').CircleParams> | Partial<import('./types').RectParams>): void {
    const shape = this.getPage(pageId)?.shapes.find(s => s.id === id)
    if (!shape) return
    const prev = JSON.parse(JSON.stringify(shape.params)) as typeof shape.params
    this.runUpdate(pageId, () => {
      Object.assign(shape.params, params)
    }, () => {
      shape.params = prev
    })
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
    if (!i || (i.x === x && i.y === y)) return
    const prev = { x: i.x, y: i.y }
    this.runUpdate(pageId, () => { i.x = x; i.y = y }, () => { i.x = prev.x; i.y = prev.y })
  }

  updateImageSize(pageId: string, id: string, width: number, height: number): void {
    const i = this.getPage(pageId)?.images.find(i => i.id === id)
    if (!i || (i.width === width && i.height === height)) return
    const prev = { width: i.width, height: i.height }
    this.runUpdate(pageId, () => { i.width = width; i.height = height }, () => { i.width = prev.width; i.height = prev.height })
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
    if (!g || (g.x === x && g.y === y)) return
    const prev = { x: g.x, y: g.y }
    this.runUpdate(pageId, () => { g.x = x; g.y = y }, () => { g.x = prev.x; g.y = prev.y })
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
    if (!n || (n.x === x && n.y === y)) return
    const prev = { x: n.x, y: n.y }
    this.runUpdate(pageId, () => { n.x = x; n.y = y }, () => { n.x = prev.x; n.y = prev.y })
  }

  // ── Rulers ──
  addRuler(pageId: string, ruler: RulerObject): void {
    const page = this.getPage(pageId)
    if (!page) return
    page.rulers.push(ruler)
    this.pushAction(pageId, {
      doIt: () => { page.rulers.push(ruler) },
      undoIt: () => { page.rulers = page.rulers.filter(r => r.id !== ruler.id) },
    })
  }

  removeRuler(pageId: string, id: string): void {
    const page = this.getPage(pageId)
    if (!page) return
    const r = page.rulers.find(r => r.id === id)
    if (!r) return
    page.rulers = page.rulers.filter(r => r.id !== id)
    this.pushAction(pageId, {
      doIt: () => { page.rulers = page.rulers.filter(r => r.id !== id) },
      undoIt: () => { page.rulers.push(r) },
    })
  }

  updateRulerPosition(pageId: string, id: string, x: number, y: number, rotation?: number): void {
    const r = this.getPage(pageId)?.rulers.find(r => r.id === id)
    if (!r) return
    const nextRotation = rotation ?? r.rotation
    if (r.x === x && r.y === y && r.rotation === nextRotation) return
    const prev = { x: r.x, y: r.y, rotation: r.rotation }
    this.runUpdate(pageId, () => {
      r.x = x
      r.y = y
      r.rotation = nextRotation
    }, () => {
      r.x = prev.x
      r.y = prev.y
      r.rotation = prev.rotation
    })
  }

  // ── Sticky Notes ──
  addStickyNote(pageId: string, note: StickyNoteObject): void {
    const page = this.getPage(pageId)
    if (!page) return
    page.stickyNotes.push(note)
    this.pushAction(pageId, {
      doIt: () => { page.stickyNotes.push(note) },
      undoIt: () => { page.stickyNotes = page.stickyNotes.filter(n => n.id !== note.id) },
    })
  }

  removeStickyNote(pageId: string, id: string): void {
    const page = this.getPage(pageId)
    if (!page) return
    const n = page.stickyNotes.find(n => n.id === id)
    if (!n) return
    page.stickyNotes = page.stickyNotes.filter(n => n.id !== id)
    this.pushAction(pageId, {
      doIt: () => { page.stickyNotes = page.stickyNotes.filter(n => n.id !== id) },
      undoIt: () => { page.stickyNotes.push(n) },
    })
  }

  updateStickyNotePosition(pageId: string, id: string, x: number, y: number): void {
    const n = this.getPage(pageId)?.stickyNotes.find(n => n.id === id)
    if (!n || (n.x === x && n.y === y)) return
    const prev = { x: n.x, y: n.y }
    this.runUpdate(pageId, () => { n.x = x; n.y = y }, () => { n.x = prev.x; n.y = prev.y })
  }

  updateStickyNoteText(pageId: string, id: string, text: string): void {
    const n = this.getPage(pageId)?.stickyNotes.find(n => n.id === id)
    if (!n || n.text === text) return
    const prev = n.text
    this.runUpdate(pageId, () => { n.text = text }, () => { n.text = prev })
  }

  updateStickyNoteColor(pageId: string, id: string, color: string): void {
    const n = this.getPage(pageId)?.stickyNotes.find(n => n.id === id)
    if (!n || n.color === color) return
    const prev = n.color
    this.runUpdate(pageId, () => { n.color = color }, () => { n.color = prev })
  }

  // ── Connectors ──
  addConnector(pageId: string, conn: ConnectorObject): void {
    const page = this.getPage(pageId)
    if (!page) return
    page.connectors.push(conn)
    this.pushAction(pageId, {
      doIt: () => { page.connectors.push(conn) },
      undoIt: () => { page.connectors = page.connectors.filter(c => c.id !== conn.id) },
    })
  }

  updateConnectorLabel(pageId: string, id: string, label: string): void {
    const c = this.getPage(pageId)?.connectors.find(c => c.id === id)
    if (!c) return
    const next = label || undefined
    if (c.label === next) return
    const prev = c.label
    this.runUpdate(pageId, () => { c.label = next }, () => { c.label = prev })
  }

  removeConnector(pageId: string, id: string): void {
    const page = this.getPage(pageId)
    if (!page) return
    const c = page.connectors.find(c => c.id === id)
    if (!c) return
    page.connectors = page.connectors.filter(c => c.id !== id)
    this.pushAction(pageId, {
      doIt: () => { page.connectors = page.connectors.filter(c => c.id !== id) },
      undoIt: () => { page.connectors.push(c) },
    })
  }

  // ── Flowchart Blocks ──
  addFlowchartBlock(pageId: string, block: FlowchartBlock): void {
    const page = this.getPage(pageId)
    if (!page) return
    page.flowchartBlocks.push(block)
    this.pushAction(pageId, {
      doIt: () => { page.flowchartBlocks.push(block) },
      undoIt: () => { page.flowchartBlocks = page.flowchartBlocks.filter(b => b.id !== block.id) },
    })
  }

  removeFlowchartBlock(pageId: string, id: string): void {
    const page = this.getPage(pageId)
    if (!page) return
    const block = page.flowchartBlocks.find(b => b.id === id)
    if (!block) return
    page.flowchartBlocks = page.flowchartBlocks.filter(b => b.id !== id)
    this.pushAction(pageId, {
      doIt: () => { page.flowchartBlocks = page.flowchartBlocks.filter(b => b.id !== id) },
      undoIt: () => { page.flowchartBlocks.push(block) },
    })
  }

  updateFlowchartBlockPosition(pageId: string, id: string, x: number, y: number): void {
    const b = this.getPage(pageId)?.flowchartBlocks.find(b => b.id === id)
    if (!b || (b.x === x && b.y === y)) return
    const prev = { x: b.x, y: b.y }
    this.runUpdate(pageId, () => { b.x = x; b.y = y }, () => { b.x = prev.x; b.y = prev.y })
  }

  // ── Voice Notes ──
  addVoiceNote(pageId: string, note: VoiceNote, skipUndo = false): void {
    const page = this.getPage(pageId)
    if (!page) return
    page.voiceNotes.push(note)
    if (!skipUndo) {
      this.pushAction(pageId, {
        doIt: () => { page.voiceNotes.push(note) },
        undoIt: () => { page.voiceNotes = page.voiceNotes.filter(v => v.id !== note.id) },
      })
    }
  }

  removeVoiceNote(pageId: string, id: string): void {
    const page = this.getPage(pageId)
    if (!page) return
    const note = page.voiceNotes.find(v => v.id === id)
    if (!note) return
    page.voiceNotes = page.voiceNotes.filter(v => v.id !== id)
    this.pushAction(pageId, {
      doIt: () => { page.voiceNotes = page.voiceNotes.filter(v => v.id !== id) },
      undoIt: () => { page.voiceNotes.push(note) },
    })
  }

  // ── Frames ──
  addFrame(pageId: string, frame: FrameObject, skipUndo = false): void {
    const page = this.getPage(pageId)
    if (!page) return
    page.frames.push(frame)
    if (!skipUndo) {
      this.pushAction(pageId, {
        doIt: () => { page.frames.push(frame) },
        undoIt: () => { page.frames = page.frames.filter(f => f.id !== frame.id) },
      })
    }
  }

  removeFrame(pageId: string, id: string): void {
    const page = this.getPage(pageId)
    if (!page) return
    const frame = page.frames.find(f => f.id === id)
    if (!frame) return
    page.frames = page.frames.filter(f => f.id !== id)
    this.pushAction(pageId, {
      doIt: () => { page.frames = page.frames.filter(f => f.id !== id) },
      undoIt: () => { page.frames.push(frame) },
    })
  }

  // ── Tables ──
  addTable(pageId: string, table: TableObject, skipUndo = false): void {
    const page = this.getPage(pageId)
    if (!page) return
    page.tables.push(table)
    if (!skipUndo) {
      this.pushAction(pageId, {
        doIt: () => { page.tables.push(table) },
        undoIt: () => { page.tables = page.tables.filter(t => t.id !== table.id) },
      })
    }
  }

  removeTable(pageId: string, id: string): void {
    const page = this.getPage(pageId)
    if (!page) return
    const table = page.tables.find(t => t.id === id)
    if (!table) return
    page.tables = page.tables.filter(t => t.id !== id)
    this.pushAction(pageId, {
      doIt: () => { page.tables = page.tables.filter(t => t.id !== id) },
      undoIt: () => { page.tables.push(table) },
    })
  }

  updateTablePosition(pageId: string, id: string, x: number, y: number): void {
    const t = this.getPage(pageId)?.tables.find(t => t.id === id)
    if (!t || (t.x === x && t.y === y)) return
    const prev = { x: t.x, y: t.y }
    this.runUpdate(pageId, () => { t.x = x; t.y = y }, () => { t.x = prev.x; t.y = prev.y })
  }

  // ── Group move (single undo entry for multi-object drag) ──
  commitGroupMove(pageId: string, moves: Array<{id: string; dx: number; dy: number}>): void {
    const page = this.getPage(pageId)
    if (!page || moves.length === 0) return

    const applyMoves = (sign: 1 | -1) => {
      for (const m of moves) {
        const dx = m.dx * sign
        const dy = m.dy * sign
        for (const s of page.strokes) if (s.id === m.id) { for (let i = 0; i < s.points.length; i += 2) { s.points[i] += dx; s.points[i + 1] += dy } }
        for (const t of page.texts) if (t.id === m.id) { t.x += dx; t.y += dy }
        for (const l of page.latexObjects) if (l.id === m.id) { l.x += dx; l.y += dy }
        for (const a of page.annotations) if (a.id === m.id) { a.x += dx; a.y += dy }
        for (const img of page.images) if (img.id === m.id) { img.x += dx; img.y += dy }
        for (const sn of page.stickyNotes) if (sn.id === m.id) { sn.x += dx; sn.y += dy }
        for (const nb of page.notebooks) if (nb.id === m.id) { nb.x += dx; nb.y += dy }
        for (const g of page.gifs) if (g.id === m.id) { g.x += dx; g.y += dy }
        for (const tbl of page.tables) if (tbl.id === m.id) { tbl.x += dx; tbl.y += dy }
      }
    }

    // Objects are already at their final positions (moved during drag),
    // so we only push an undo/redo action without re-applying.
    this.pushAction(pageId, {
      doIt: () => applyMoves(1),
      undoIt: () => applyMoves(-1),
    })
  }
}
