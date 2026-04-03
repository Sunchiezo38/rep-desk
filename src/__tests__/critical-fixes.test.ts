import { describe, it, expect } from 'vitest'
import { BoardState } from '../board/BoardState'

// ═══════════════════════════════════════════
// UNDO / REDO (ФИКС 1)
// ═══════════════════════════════════════════
describe('Undo/Redo system', () => {
  it('undo removes last stroke', () => {
    const bs = new BoardState()
    const pid = bs.getPages()[0].id
    bs.addStroke(pid, { id: 's1', points: [0, 0, 10, 10], color: '#000', width: 2 })
    expect(bs.getPage(pid)!.strokes).toHaveLength(1)
    expect(bs.undo(pid)).toBe(true)
    expect(bs.getPage(pid)!.strokes).toHaveLength(0)
  })

  it('redo re-adds undone stroke', () => {
    const bs = new BoardState()
    const pid = bs.getPages()[0].id
    bs.addStroke(pid, { id: 's1', points: [0, 0, 10, 10], color: '#000', width: 2 })
    bs.undo(pid)
    expect(bs.redo(pid)).toBe(true)
    expect(bs.getPage(pid)!.strokes).toHaveLength(1)
    expect(bs.getPage(pid)!.strokes[0].id).toBe('s1')
  })

  it('undo returns false on empty stack', () => {
    const bs = new BoardState()
    expect(bs.undo(bs.getPages()[0].id)).toBe(false)
  })

  it('redo returns false on empty stack', () => {
    const bs = new BoardState()
    expect(bs.redo(bs.getPages()[0].id)).toBe(false)
  })

  it('new action clears redo stack', () => {
    const bs = new BoardState()
    const pid = bs.getPages()[0].id
    bs.addStroke(pid, { id: 's1', points: [0, 0], color: '#000', width: 1 })
    bs.undo(pid)
    bs.addStroke(pid, { id: 's2', points: [5, 5], color: '#f00', width: 2 })
    expect(bs.redo(pid)).toBe(false) // redo cleared
    expect(bs.getPage(pid)!.strokes[0].id).toBe('s2')
  })

  it('undo/redo for text', () => {
    const bs = new BoardState()
    const pid = bs.getPages()[0].id
    bs.addText(pid, { id: 't1', text: 'hello', x: 0, y: 0, fontSize: 20, color: '#000', fontFamily: 'sans' })
    expect(bs.getPage(pid)!.texts).toHaveLength(1)
    bs.undo(pid)
    expect(bs.getPage(pid)!.texts).toHaveLength(0)
    bs.redo(pid)
    expect(bs.getPage(pid)!.texts).toHaveLength(1)
  })

  it('undo/redo for latex', () => {
    const bs = new BoardState()
    const pid = bs.getPages()[0].id
    bs.addLatex(pid, { id: 'l1', latex: 'x^2', x: 0, y: 0 })
    bs.undo(pid)
    expect(bs.getPage(pid)!.latexObjects).toHaveLength(0)
    bs.redo(pid)
    expect(bs.getPage(pid)!.latexObjects).toHaveLength(1)
  })

  it('undo/redo for shape', () => {
    const bs = new BoardState()
    const pid = bs.getPages()[0].id
    bs.addShape(pid, { id: 'sh1', shapeType: 'rect', params: { x: 0, y: 0, w: 100, h: 50 }, color: '#f00', width: 2 })
    bs.undo(pid)
    expect(bs.getPage(pid)!.shapes).toHaveLength(0)
    bs.redo(pid)
    expect(bs.getPage(pid)!.shapes).toHaveLength(1)
  })

  it('undo/redo for annotation', () => {
    const bs = new BoardState()
    const pid = bs.getPages()[0].id
    bs.addAnnotation(pid, { id: 'a1', type: 'check', x: 10, y: 10, size: 30 })
    bs.undo(pid)
    expect(bs.getPage(pid)!.annotations).toHaveLength(0)
    bs.redo(pid)
    expect(bs.getPage(pid)!.annotations).toHaveLength(1)
  })

  it('undo/redo for image', () => {
    const bs = new BoardState()
    const pid = bs.getPages()[0].id
    bs.addImage(pid, { id: 'i1', dataUrl: 'data:,', x: 0, y: 0, width: 100, height: 100 })
    bs.undo(pid)
    expect(bs.getPage(pid)!.images).toHaveLength(0)
    bs.redo(pid)
    expect(bs.getPage(pid)!.images).toHaveLength(1)
  })

  it('undo/redo for graph', () => {
    const bs = new BoardState()
    const pid = bs.getPages()[0].id
    bs.addGraph(pid, { id: 'g1', expression: 'x^2', x: 0, y: 0, width: 300, height: 200, xMin: -5, xMax: 5, yMin: -5, yMax: 5, color: '#00f', showAxes: true, showGrid: true })
    bs.undo(pid)
    expect(bs.getPage(pid)!.graphs).toHaveLength(0)
    bs.redo(pid)
    expect(bs.getPage(pid)!.graphs).toHaveLength(1)
  })

  it('undo/redo for sticker', () => {
    const bs = new BoardState()
    const pid = bs.getPages()[0].id
    bs.addSticker(pid, { id: 'stk1', emoji: '⭐', x: 0, y: 0, size: 60 })
    bs.undo(pid)
    expect(bs.getPage(pid)!.stickers).toHaveLength(0)
    bs.redo(pid)
    expect(bs.getPage(pid)!.stickers).toHaveLength(1)
  })

  it('undo/redo for gif', () => {
    const bs = new BoardState()
    const pid = bs.getPages()[0].id
    bs.addGif(pid, { id: 'gif1', gifUrl: 'http://example.com/a.gif', x: 0, y: 0, width: 200, height: 150 })
    bs.undo(pid)
    expect(bs.getPage(pid)!.gifs).toHaveLength(0)
    bs.redo(pid)
    expect(bs.getPage(pid)!.gifs).toHaveLength(1)
  })

  it('multiple undo steps', () => {
    const bs = new BoardState()
    const pid = bs.getPages()[0].id
    bs.addStroke(pid, { id: 's1', points: [0, 0], color: '#000', width: 1 })
    bs.addStroke(pid, { id: 's2', points: [1, 1], color: '#f00', width: 2 })
    bs.addStroke(pid, { id: 's3', points: [2, 2], color: '#0f0', width: 3 })
    expect(bs.getPage(pid)!.strokes).toHaveLength(3)
    bs.undo(pid); bs.undo(pid); bs.undo(pid)
    expect(bs.getPage(pid)!.strokes).toHaveLength(0)
  })

  it('canUndo and canRedo reflect stack state', () => {
    const bs = new BoardState()
    const pid = bs.getPages()[0].id
    expect(bs.canUndo(pid)).toBe(false)
    expect(bs.canRedo(pid)).toBe(false)
    bs.addStroke(pid, { id: 's1', points: [0, 0], color: '#000', width: 1 })
    expect(bs.canUndo(pid)).toBe(true)
    expect(bs.canRedo(pid)).toBe(false)
    bs.undo(pid)
    expect(bs.canUndo(pid)).toBe(false)
    expect(bs.canRedo(pid)).toBe(true)
  })

  it('skipUndo flag prevents undo registration', () => {
    const bs = new BoardState()
    const pid = bs.getPages()[0].id
    bs.addStroke(pid, { id: 's1', points: [0, 0], color: '#000', width: 1 }, true)
    expect(bs.getPage(pid)!.strokes).toHaveLength(1)
    expect(bs.canUndo(pid)).toBe(false)
  })

  it('removeStroke is undoable', () => {
    const bs = new BoardState()
    const pid = bs.getPages()[0].id
    bs.addStroke(pid, { id: 's1', points: [0, 0, 10, 10], color: '#000', width: 2 })
    bs.removeStroke(pid, 's1')
    expect(bs.getPage(pid)!.strokes).toHaveLength(0)
    bs.undo(pid)
    expect(bs.getPage(pid)!.strokes).toHaveLength(1)
    expect(bs.getPage(pid)!.strokes[0].id).toBe('s1')
  })

  it('undo stack respects MAX_UNDO limit (50)', () => {
    const bs = new BoardState()
    const pid = bs.getPages()[0].id
    for (let i = 0; i < 55; i++) {
      bs.addStroke(pid, { id: `s${i}`, points: [i, i], color: '#000', width: 1 })
    }
    // Should be able to undo at most 50
    let count = 0
    while (bs.undo(pid)) count++
    expect(count).toBe(50)
  })
})

// ═══════════════════════════════════════════
// PAGE MANAGEMENT
// ═══════════════════════════════════════════
describe('Page management', () => {
  it('addPage creates page with correct number', () => {
    const bs = new BoardState()
    bs.addPage()
    expect(bs.getPages()).toHaveLength(2)
    expect(bs.getPages()[1].pageNumber).toBe(2)
  })

  it('max 50 pages', () => {
    const bs = new BoardState()
    for (let i = 0; i < 60; i++) bs.addPage()
    expect(bs.getPages().length).toBeLessThanOrEqual(50)
  })

  it('deletePage removes and renumbers', () => {
    const bs = new BoardState()
    const p2 = bs.addPage()!
    bs.addPage()
    bs.deletePage(p2.id)
    expect(bs.getPages()).toHaveLength(2)
    expect(bs.getPages()[0].pageNumber).toBe(1)
    expect(bs.getPages()[1].pageNumber).toBe(2)
  })

  it('cannot delete last page', () => {
    const bs = new BoardState()
    expect(bs.deletePage(bs.getPages()[0].id)).toBe(false)
  })

  it('duplicatePage copies content', () => {
    const bs = new BoardState()
    const pid = bs.getPages()[0].id
    bs.addStroke(pid, { id: 's1', points: [0, 0, 10, 10], color: '#000', width: 2 })
    bs.addText(pid, { id: 't1', text: 'hi', x: 0, y: 0, fontSize: 20, color: '#000', fontFamily: 'sans' })
    const dup = bs.duplicatePage(pid)!
    expect(dup.strokes).toHaveLength(1)
    expect(dup.texts).toHaveLength(1)
    expect(dup.strokes[0].id).not.toBe('s1') // new UUID
  })

  it('clearPage removes all content', () => {
    const bs = new BoardState()
    const pid = bs.getPages()[0].id
    bs.addStroke(pid, { id: 's1', points: [0, 0], color: '#000', width: 1 })
    bs.addText(pid, { id: 't1', text: 'hi', x: 0, y: 0, fontSize: 20, color: '#000', fontFamily: 'sans' })
    bs.clearPage(pid)
    const p = bs.getPage(pid)!
    expect(p.strokes).toHaveLength(0)
    expect(p.texts).toHaveLength(0)
  })

  it('reorderPages swaps correctly', () => {
    const bs = new BoardState()
    const p1id = bs.getPages()[0].id
    const p2 = bs.addPage()!
    bs.reorderPages(0, 1)
    expect(bs.getPages()[0].id).toBe(p2.id)
    expect(bs.getPages()[1].id).toBe(p1id)
  })

  it('setGridType changes grid', () => {
    const bs = new BoardState()
    const pid = bs.getPages()[0].id
    bs.setGridType(pid, 'lined')
    expect(bs.getPage(pid)!.gridType).toBe('lined')
  })

  it('setPageBackgroundColor works', () => {
    const bs = new BoardState()
    const pid = bs.getPages()[0].id
    bs.setPageBackgroundColor(pid, '#ff0000')
    expect(bs.getPage(pid)!.pageBackgroundColor).toBe('#ff0000')
  })
})

// ═══════════════════════════════════════════
// OBJECT OPERATIONS
// ═══════════════════════════════════════════
describe('Object operations', () => {
  it('updateTextPosition moves text', () => {
    const bs = new BoardState()
    const pid = bs.getPages()[0].id
    bs.addText(pid, { id: 't1', text: 'hi', x: 10, y: 20, fontSize: 20, color: '#000', fontFamily: 'sans' })
    bs.updateTextPosition(pid, 't1', 50, 60)
    const t = bs.getPage(pid)!.texts[0]
    expect(t.x).toBe(50)
    expect(t.y).toBe(60)
  })

  it('updateTextContent changes text', () => {
    const bs = new BoardState()
    const pid = bs.getPages()[0].id
    bs.addText(pid, { id: 't1', text: 'old', x: 0, y: 0, fontSize: 20, color: '#000', fontFamily: 'sans' })
    bs.updateTextContent(pid, 't1', 'new')
    expect(bs.getPage(pid)!.texts[0].text).toBe('new')
  })

  it('updateLatexPosition moves latex', () => {
    const bs = new BoardState()
    const pid = bs.getPages()[0].id
    bs.addLatex(pid, { id: 'l1', latex: 'x', x: 0, y: 0 })
    bs.updateLatexPosition(pid, 'l1', 100, 200)
    const l = bs.getPage(pid)!.latexObjects[0]
    expect(l.x).toBe(100)
    expect(l.y).toBe(200)
  })

  it('updateShapePosition moves shape', () => {
    const bs = new BoardState()
    const pid = bs.getPages()[0].id
    bs.addShape(pid, { id: 'sh1', shapeType: 'rect', params: { x: 10, y: 20, w: 100, h: 50 }, color: '#f00', width: 2 })
    bs.updateShapePosition(pid, 'sh1', 5, 10)
    const p = bs.getPage(pid)!.shapes[0].params as { x: number; y: number }
    expect(p.x).toBe(15)
    expect(p.y).toBe(30)
  })

  it('updateShapePosition moves line', () => {
    const bs = new BoardState()
    const pid = bs.getPages()[0].id
    bs.addShape(pid, { id: 'sh1', shapeType: 'line', params: { x1: 0, y1: 0, x2: 100, y2: 100 }, color: '#000', width: 1 })
    bs.updateShapePosition(pid, 'sh1', 10, 20)
    const p = bs.getPage(pid)!.shapes[0].params as { x1: number; y1: number; x2: number; y2: number }
    expect(p.x1).toBe(10)
    expect(p.y1).toBe(20)
    expect(p.x2).toBe(110)
    expect(p.y2).toBe(120)
  })

  it('updateShapePosition moves circle', () => {
    const bs = new BoardState()
    const pid = bs.getPages()[0].id
    bs.addShape(pid, { id: 'sh1', shapeType: 'circle', params: { cx: 50, cy: 50, radius: 30 }, color: '#000', width: 1 })
    bs.updateShapePosition(pid, 'sh1', 10, -10)
    const p = bs.getPage(pid)!.shapes[0].params as { cx: number; cy: number }
    expect(p.cx).toBe(60)
    expect(p.cy).toBe(40)
  })

  it('updateImagePosition moves image', () => {
    const bs = new BoardState()
    const pid = bs.getPages()[0].id
    bs.addImage(pid, { id: 'i1', dataUrl: 'data:,', x: 0, y: 0, width: 100, height: 100 })
    bs.updateImagePosition(pid, 'i1', 50, 60)
    expect(bs.getPage(pid)!.images[0].x).toBe(50)
  })

  it('updateImageSize resizes image', () => {
    const bs = new BoardState()
    const pid = bs.getPages()[0].id
    bs.addImage(pid, { id: 'i1', dataUrl: 'data:,', x: 0, y: 0, width: 100, height: 100 })
    bs.updateImageSize(pid, 'i1', 200, 150)
    expect(bs.getPage(pid)!.images[0].width).toBe(200)
    expect(bs.getPage(pid)!.images[0].height).toBe(150)
  })

  it('addStickyNote and removeStickyNote', () => {
    const bs = new BoardState()
    const pid = bs.getPages()[0].id
    bs.addStickyNote(pid, { id: 'sn1', text: 'note', x: 0, y: 0, color: '#ffeb3b', width: 180, height: 120 })
    expect(bs.getPage(pid)!.stickyNotes).toHaveLength(1)
    bs.removeStickyNote(pid, 'sn1')
    expect(bs.getPage(pid)!.stickyNotes).toHaveLength(0)
  })

  it('addConnector and removeConnector', () => {
    const bs = new BoardState()
    const pid = bs.getPages()[0].id
    bs.addConnector(pid, { id: 'c1', fromId: 'a', toId: 'b', color: '#000', width: 1, arrowHead: true })
    expect(bs.getPage(pid)!.connectors).toHaveLength(1)
    bs.removeConnector(pid, 'c1')
    expect(bs.getPage(pid)!.connectors).toHaveLength(0)
  })

  it('addRuler and removeRuler', () => {
    const bs = new BoardState()
    const pid = bs.getPages()[0].id
    bs.addRuler(pid, { id: 'r1', x: 100, y: 100, width: 300, type: 'ruler', rotation: 0 })
    expect(bs.getPage(pid)!.rulers).toHaveLength(1)
    bs.removeRuler(pid, 'r1')
    expect(bs.getPage(pid)!.rulers).toHaveLength(0)
  })

  it('addNotebook and removeNotebook', () => {
    const bs = new BoardState()
    const pid = bs.getPages()[0].id
    bs.addNotebook(pid, { id: 'n1', x: 0, y: 0, width: 600, height: 800, background: 'grid' })
    expect(bs.getPage(pid)!.notebooks).toHaveLength(1)
    bs.removeNotebook(pid, 'n1')
    expect(bs.getPage(pid)!.notebooks).toHaveLength(0)
  })

  it('addTable and removeTable', () => {
    const bs = new BoardState()
    const pid = bs.getPages()[0].id
    bs.addTable(pid, { id: 'tbl1', x: 0, y: 0, rows: 3, cols: 3, cells: [['','',''],['','',''],['','','']], width: 240, height: 90, color: '#000' })
    expect(bs.getPage(pid)!.tables).toHaveLength(1)
    bs.removeTable(pid, 'tbl1')
    expect(bs.getPage(pid)!.tables).toHaveLength(0)
  })

  it('addFlowchartBlock and removeFlowchartBlock', () => {
    const bs = new BoardState()
    const pid = bs.getPages()[0].id
    bs.addFlowchartBlock(pid, { id: 'fb1', blockType: 'process', text: 'Start', x: 0, y: 0, width: 120, height: 60, color: '#3b82f6' })
    expect(bs.getPage(pid)!.flowchartBlocks).toHaveLength(1)
    bs.removeFlowchartBlock(pid, 'fb1')
    expect(bs.getPage(pid)!.flowchartBlocks).toHaveLength(0)
  })
})

// ═══════════════════════════════════════════
// SERIALIZE / DESERIALIZE
// ═══════════════════════════════════════════
describe('Serialization', () => {
  it('round-trip preserves all object types', () => {
    const bs = new BoardState()
    const pid = bs.getPages()[0].id
    bs.addStroke(pid, { id: 's1', points: [0, 0, 10, 10], color: '#000', width: 2 })
    bs.addText(pid, { id: 't1', text: 'hi', x: 0, y: 0, fontSize: 20, color: '#000', fontFamily: 'sans' })
    bs.addLatex(pid, { id: 'l1', latex: 'x^2', x: 0, y: 0 })
    bs.addShape(pid, { id: 'sh1', shapeType: 'rect', params: { x: 0, y: 0, w: 100, h: 50 }, color: '#f00', width: 2 })
    bs.addImage(pid, { id: 'i1', dataUrl: 'data:,', x: 0, y: 0, width: 50, height: 50 })
    bs.addAnnotation(pid, { id: 'a1', type: 'check', x: 10, y: 10, size: 30 })
    bs.addGraph(pid, { id: 'g1', expression: 'x', x: 0, y: 0, width: 200, height: 150, xMin: -5, xMax: 5, yMin: -5, yMax: 5, color: '#00f', showAxes: true, showGrid: true })

    const json = bs.serialize()
    const bs2 = new BoardState()
    bs2.deserialize(json)
    const p = bs2.getPages()[0]
    expect(p.strokes).toHaveLength(1)
    expect(p.texts).toHaveLength(1)
    expect(p.latexObjects).toHaveLength(1)
    expect(p.shapes).toHaveLength(1)
    expect(p.images).toHaveLength(1)
    expect(p.annotations).toHaveLength(1)
    expect(p.graphs).toHaveLength(1)
  })

  it('deserialize handles missing fields gracefully', () => {
    const bs = new BoardState()
    bs.deserialize({ pages: [{ id: 'p1', pageNumber: 1, gridType: 'dots', strokes: [], texts: [] } as never] })
    const p = bs.getPage('p1')!
    expect(p.latexObjects).toEqual([])
    expect(p.shapes).toEqual([])
    expect(p.images).toEqual([])
    expect(p.stickyNotes).toEqual([])
  })

  it('multi-page serialize/deserialize', () => {
    const bs = new BoardState()
    bs.addPage()
    bs.addPage()
    const json = bs.serialize()
    expect(json.pages).toHaveLength(3)
    const bs2 = new BoardState()
    bs2.deserialize(json)
    expect(bs2.getPages()).toHaveLength(3)
  })
})

// ═══════════════════════════════════════════
// CONSPECTUS (ФИКС 10)
// ═══════════════════════════════════════════
describe('ConspectusService', () => {
  it('buildConspectusFromBoard generates from real data', async () => {
    const { generateConspectus } = await import('../services/ConspectusService')
    const transcript = { fullText: '', segments: [] as Array<{ text: string; start: number; end: number }>, language: 'ru', durationSeconds: 300, wordCount: 0 }
    const result = await generateConspectus(transcript, 'Тест', [])
    expect(result.topic).toBe('Тест')
    expect(result.markdown).toContain('Тест')
    expect(result.markdown).toContain('Дата:')
    expect(result.markdown).not.toContain('Квадратные уравнения')
  })
})

// ═══════════════════════════════════════════
// BOARD ANALYZER LABELS (ФИКС 9)
// ═══════════════════════════════════════════
describe('BoardAnalyzer Russian labels', () => {
  it('getScoreLabel returns Russian', async () => {
    const { getScoreLabel } = await import('../board/analytics/BoardAnalyzer')
    expect(getScoreLabel(90).label).toBe('Отлично')
    expect(getScoreLabel(70).label).toBe('Хорошо')
    expect(getScoreLabel(50).label).toBe('Нормально')
    expect(getScoreLabel(20).label).toBe('Нужна доработка')
  })
})
