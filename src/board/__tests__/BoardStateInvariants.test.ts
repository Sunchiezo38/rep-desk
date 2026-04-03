import { describe, expect, it } from 'vitest'
import { BoardState } from '../BoardState'

function createState() {
  const board = new BoardState()
  const pageId = board.getPages()[0].id
  return { board, pageId }
}

function getHistory(board: BoardState, pageId: string) {
  return (board as unknown as { history: Map<string, { undoStack: unknown[]; redoStack: unknown[] }> }).history.get(pageId)
}

describe('BoardState invariants', () => {
  it('addStroke -> undo -> redo restores identical serialized state', () => {
    const { board, pageId } = createState()
    board.addStroke(pageId, { id: 's1', points: [0, 0, 20, 20], color: '#000', width: 2 })
    const beforeUndo = board.serialize()

    board.undo(pageId)
    board.redo(pageId)

    expect(board.serialize()).toEqual(beforeUndo)
  })

  it('addText -> updateTextPosition -> undo returns to original position', () => {
    const { board, pageId } = createState()
    board.addText(pageId, { id: 't1', text: 'x', x: 10, y: 20, fontSize: 18, color: '#000', fontFamily: 'sans-serif' })

    board.updateTextPosition(pageId, 't1', 100, 200)
    board.undo(pageId)

    expect(board.getPage(pageId)?.texts[0]).toMatchObject({ x: 10, y: 20 })
  })

  it('clearPage empties every object collection', () => {
    const { board, pageId } = createState()
    board.addStroke(pageId, { id: 's1', points: [0, 0], color: '#000', width: 1 })
    board.addText(pageId, { id: 't1', text: 'x', x: 0, y: 0, fontSize: 16, color: '#000', fontFamily: 'sans-serif' })
    board.addLatex(pageId, { id: 'l1', latex: 'x^2', x: 0, y: 0 })
    board.addShape(pageId, { id: 'sh1', shapeType: 'rect', params: { x: 0, y: 0, w: 10, h: 10 }, color: '#000', width: 1 })
    board.addGraph(pageId, { id: 'g1', expression: 'x', xMin: -5, xMax: 5, yMin: -5, yMax: 5, x: 0, y: 0, width: 100, height: 100, color: '#00f', showAxes: true, showGrid: true })
    board.addAnnotation(pageId, { id: 'a1', type: 'check', x: 0, y: 0, size: 20 })
    board.addImage(pageId, { id: 'i1', dataUrl: 'data:,', x: 0, y: 0, width: 10, height: 10 })
    board.addVoiceNote(pageId, { id: 'v1', x: 0, y: 0, audioDataUrl: 'data:,', duration: 1 })
    board.addSticker(pageId, { id: 'stk1', emoji: '✓', x: 0, y: 0, size: 24 })
    board.addFrame(pageId, { id: 'f1', frameType: 'important', x: 0, y: 0, width: 10, height: 10, text: '!' })
    board.addGif(pageId, { id: 'gif1', gifUrl: 'https://example.com/a.gif', x: 0, y: 0, width: 10, height: 10 })
    board.addNotebook(pageId, { id: 'n1', x: 0, y: 0, width: 100, height: 100, background: 'grid' })
    board.addRuler(pageId, { id: 'r1', x: 0, y: 0, width: 100, rotation: 0, type: 'ruler' })
    board.addStickyNote(pageId, { id: 'sn1', x: 0, y: 0, width: 120, height: 80, text: 'note', color: '#ff0' })
    board.addConnector(pageId, { id: 'c1', fromId: 'a', toId: 'b', color: '#000', width: 1 })
    board.addFlowchartBlock(pageId, { id: 'fb1', blockType: 'process', text: 'step', x: 0, y: 0, width: 100, height: 40, color: '#0f0' })
    board.addTable(pageId, { id: 'tb1', x: 0, y: 0, rows: 2, cols: 2, cells: [['a', 'b'], ['c', 'd']], width: 100, height: 60, color: '#000' })

    board.clearPage(pageId)
    const page = board.getPage(pageId)!

    expect(page.strokes).toHaveLength(0)
    expect(page.texts).toHaveLength(0)
    expect(page.latexObjects).toHaveLength(0)
    expect(page.shapes).toHaveLength(0)
    expect(page.graphs).toHaveLength(0)
    expect(page.annotations).toHaveLength(0)
    expect(page.images).toHaveLength(0)
    expect(page.voiceNotes).toHaveLength(0)
    expect(page.stickers).toHaveLength(0)
    expect(page.frames).toHaveLength(0)
    expect(page.gifs).toHaveLength(0)
    expect(page.notebooks).toHaveLength(0)
    expect(page.rulers).toHaveLength(0)
    expect(page.stickyNotes).toHaveLength(0)
    expect(page.connectors).toHaveLength(0)
    expect(page.flowchartBlocks).toHaveLength(0)
    expect(page.tables).toHaveLength(0)
  })

  it('50 addStroke + 50 undo leaves redo stack at 50 and no visible strokes', () => {
    const { board, pageId } = createState()
    for (let i = 0; i < 50; i++) {
      board.addStroke(pageId, { id: `s${i}`, points: [i, i], color: '#000', width: 1 })
    }
    for (let i = 0; i < 50; i++) board.undo(pageId)

    expect(board.getPage(pageId)?.strokes).toHaveLength(0)
    const history = getHistory(board, pageId)
    expect(history?.undoStack).toHaveLength(0)
    expect(history?.redoStack).toHaveLength(50)
  })

  it('MAX_UNDO is capped at 50 actions', () => {
    const { board, pageId } = createState()
    for (let i = 0; i < 60; i++) {
      board.addStroke(pageId, { id: `s${i}`, points: [i, i], color: '#000', width: 1 })
    }

    const history = getHistory(board, pageId)
    expect(history?.undoStack.length ?? 0).toBeLessThanOrEqual(50)
  })

  it('serialize -> deserialize round-trip preserves strokes', () => {
    const { board, pageId } = createState()
    board.addStroke(pageId, { id: 's1', points: [1, 2, 3, 4], color: '#123', width: 2 })
    const clone = new BoardState()
    clone.deserialize(board.serialize())
    expect(clone.getPage(pageId)?.strokes).toEqual(board.getPage(pageId)?.strokes)
  })

  it('serialize -> deserialize round-trip preserves texts', () => {
    const { board, pageId } = createState()
    board.addText(pageId, { id: 't1', text: 'hello', x: 10, y: 20, fontSize: 16, color: '#000', fontFamily: 'sans-serif' })
    const clone = new BoardState()
    clone.deserialize(board.serialize())
    expect(clone.getPage(pageId)?.texts).toEqual(board.getPage(pageId)?.texts)
  })

  it('serialize -> deserialize round-trip preserves latex objects', () => {
    const { board, pageId } = createState()
    board.addLatex(pageId, { id: 'l1', latex: 'x^2+1', x: 10, y: 20, scale: 1.2 })
    const clone = new BoardState()
    clone.deserialize(board.serialize())
    expect(clone.getPage(pageId)?.latexObjects).toEqual(board.getPage(pageId)?.latexObjects)
  })

  it('serialize -> deserialize round-trip preserves shapes', () => {
    const { board, pageId } = createState()
    board.addShape(pageId, { id: 'sh1', shapeType: 'circle', params: { cx: 50, cy: 60, radius: 20 }, color: '#f00', width: 3 })
    const clone = new BoardState()
    clone.deserialize(board.serialize())
    expect(clone.getPage(pageId)?.shapes).toEqual(board.getPage(pageId)?.shapes)
  })

  it('serialize -> deserialize round-trip preserves images', () => {
    const { board, pageId } = createState()
    board.addImage(pageId, { id: 'i1', dataUrl: 'data:,abc', x: 1, y: 2, width: 3, height: 4 })
    const clone = new BoardState()
    clone.deserialize(board.serialize())
    expect(clone.getPage(pageId)?.images).toEqual(board.getPage(pageId)?.images)
  })

  it('serialize -> deserialize round-trip preserves sticky notes', () => {
    const { board, pageId } = createState()
    board.addStickyNote(pageId, { id: 'sn1', x: 1, y: 2, width: 120, height: 80, text: 'A', color: '#ff0' })
    const clone = new BoardState()
    clone.deserialize(board.serialize())
    expect(clone.getPage(pageId)?.stickyNotes).toEqual(board.getPage(pageId)?.stickyNotes)
  })

  it('serialize -> deserialize round-trip preserves notebooks', () => {
    const { board, pageId } = createState()
    board.addNotebook(pageId, { id: 'n1', x: 3, y: 4, width: 200, height: 300, background: 'lined' })
    const clone = new BoardState()
    clone.deserialize(board.serialize())
    expect(clone.getPage(pageId)?.notebooks).toEqual(board.getPage(pageId)?.notebooks)
  })

  it('serialize -> deserialize round-trip preserves tables', () => {
    const { board, pageId } = createState()
    board.addTable(pageId, { id: 'tb1', x: 0, y: 0, rows: 2, cols: 2, cells: [['1', '2'], ['3', '4']], width: 120, height: 60, color: '#000' })
    const clone = new BoardState()
    clone.deserialize(board.serialize())
    expect(clone.getPage(pageId)?.tables).toEqual(board.getPage(pageId)?.tables)
  })

  it('concurrent add/remove on different object types does not cross-contaminate collections', () => {
    const { board, pageId } = createState()
    board.addStroke(pageId, { id: 's1', points: [0, 0, 1, 1], color: '#000', width: 1 })
    board.addText(pageId, { id: 't1', text: 'x', x: 0, y: 0, fontSize: 14, color: '#000', fontFamily: 'sans-serif' })
    board.addStickyNote(pageId, { id: 'sn1', x: 0, y: 0, width: 100, height: 80, text: 'note', color: '#ff0' })

    board.removeStroke(pageId, 's1')
    board.removeText(pageId, 't1')

    const page = board.getPage(pageId)!
    expect(page.strokes).toHaveLength(0)
    expect(page.texts).toHaveLength(0)
    expect(page.stickyNotes).toHaveLength(1)
    expect(page.stickyNotes[0].id).toBe('sn1')
  })

  it('sticky note text update participates in undo/redo', () => {
    const { board, pageId } = createState()
    board.addStickyNote(pageId, { id: 'sn1', x: 0, y: 0, width: 100, height: 80, text: 'old', color: '#ff0' })
    board.updateStickyNoteText(pageId, 'sn1', 'new')
    board.undo(pageId)
    expect(board.getPage(pageId)?.stickyNotes[0].text).toBe('old')
    board.redo(pageId)
    expect(board.getPage(pageId)?.stickyNotes[0].text).toBe('new')
  })
})
