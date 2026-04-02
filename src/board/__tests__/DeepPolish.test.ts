import { describe, it, expect } from 'vitest'
import { BoardState } from '../BoardState'
import { safeParse } from '../../shared/safeParse'

describe('FlowchartBlock CRUD', () => {
  it('adds and removes flowchart block', () => {
    const bs = new BoardState()
    const p = bs.getPages()[0]
    bs.addFlowchartBlock(p.id, { id: 'fb1', blockType: 'process', text: 'Start', x: 100, y: 100, width: 140, height: 60, color: '#333' })
    expect(p.flowchartBlocks.length).toBe(1)
    bs.removeFlowchartBlock(p.id, 'fb1')
    expect(p.flowchartBlocks.length).toBe(0)
  })

  it('undo/redo flowchart block', () => {
    const bs = new BoardState()
    const p = bs.getPages()[0]
    bs.addFlowchartBlock(p.id, { id: 'fb1', blockType: 'condition', text: 'x > 0?', x: 200, y: 200, width: 140, height: 80, color: '#333' })
    expect(p.flowchartBlocks.length).toBe(1)
    bs.undo(p.id)
    expect(p.flowchartBlocks.length).toBe(0)
    bs.redo(p.id)
    expect(p.flowchartBlocks.length).toBe(1)
  })

  it('updates position', () => {
    const bs = new BoardState()
    const p = bs.getPages()[0]
    bs.addFlowchartBlock(p.id, { id: 'fb1', blockType: 'terminal', text: 'End', x: 50, y: 50, width: 120, height: 40, color: '#333' })
    bs.updateFlowchartBlockPosition(p.id, 'fb1', 300, 400)
    expect(p.flowchartBlocks[0].x).toBe(300)
    expect(p.flowchartBlocks[0].y).toBe(400)
  })
})

describe('Connector CRUD', () => {
  it('adds and removes connector', () => {
    const bs = new BoardState()
    const p = bs.getPages()[0]
    bs.addConnector(p.id, { id: 'c1', fromId: 'a', toId: 'b', color: '#333', width: 2 })
    expect(p.connectors.length).toBe(1)
    bs.removeConnector(p.id, 'c1')
    expect(p.connectors.length).toBe(0)
  })

  it('undo/redo connector', () => {
    const bs = new BoardState()
    const p = bs.getPages()[0]
    bs.addConnector(p.id, { id: 'c1', fromId: 'x', toId: 'y', color: '#f00', width: 1 })
    bs.undo(p.id)
    expect(p.connectors.length).toBe(0)
    bs.redo(p.id)
    expect(p.connectors.length).toBe(1)
  })

  it('connector with label and style', () => {
    const bs = new BoardState()
    const p = bs.getPages()[0]
    bs.addConnector(p.id, { id: 'c1', fromId: 'a', toId: 'b', color: '#333', width: 2, label: 'Да', style: 'dashed', arrowHead: false })
    expect(p.connectors[0].label).toBe('Да')
    expect(p.connectors[0].style).toBe('dashed')
    expect(p.connectors[0].arrowHead).toBe(false)
  })
})

describe('StickyNote CRUD', () => {
  it('adds and removes sticky note', () => {
    const bs = new BoardState()
    const p = bs.getPages()[0]
    bs.addStickyNote(p.id, { id: 'sn1', x: 100, y: 100, width: 200, height: 150, text: 'Note', color: '#FFF9C4' })
    expect(p.stickyNotes.length).toBe(1)
    bs.removeStickyNote(p.id, 'sn1')
    expect(p.stickyNotes.length).toBe(0)
  })

  it('updates text and position', () => {
    const bs = new BoardState()
    const p = bs.getPages()[0]
    bs.addStickyNote(p.id, { id: 'sn1', x: 0, y: 0, width: 200, height: 150, text: 'Old', color: '#FFF9C4' })
    bs.updateStickyNoteText(p.id, 'sn1', 'New text')
    expect(p.stickyNotes[0].text).toBe('New text')
    bs.updateStickyNotePosition(p.id, 'sn1', 50, 60)
    expect(p.stickyNotes[0].x).toBe(50)
  })
})

describe('Notebook CRUD', () => {
  it('adds and removes notebook', () => {
    const bs = new BoardState()
    const p = bs.getPages()[0]
    bs.addNotebook(p.id, { id: 'nb1', x: 200, y: 200, width: 595, height: 842, background: 'grid' })
    expect(p.notebooks.length).toBe(1)
    bs.removeNotebook(p.id, 'nb1')
    expect(p.notebooks.length).toBe(0)
  })

  it('undo/redo notebook', () => {
    const bs = new BoardState()
    const p = bs.getPages()[0]
    bs.addNotebook(p.id, { id: 'nb1', x: 100, y: 100, width: 400, height: 600, background: 'lined' })
    bs.undo(p.id)
    expect(p.notebooks.length).toBe(0)
    bs.redo(p.id)
    expect(p.notebooks.length).toBe(1)
  })
})

describe('Ruler CRUD', () => {
  it('adds and removes ruler', () => {
    const bs = new BoardState()
    const p = bs.getPages()[0]
    bs.addRuler(p.id, { id: 'r1', x: 100, y: 100, width: 300, rotation: 0, type: 'ruler' })
    expect(p.rulers.length).toBe(1)
    bs.removeRuler(p.id, 'r1')
    expect(p.rulers.length).toBe(0)
  })
})

describe('safeParse', () => {
  it('parses valid JSON', () => {
    expect(safeParse('{"a":1}', {})).toEqual({ a: 1 })
    expect(safeParse('[1,2,3]', [])).toEqual([1, 2, 3])
  })

  it('returns fallback for invalid JSON', () => {
    expect(safeParse('not json', [])).toEqual([])
    expect(safeParse('{broken', { x: 0 })).toEqual({ x: 0 })
  })

  it('returns fallback for null/undefined', () => {
    expect(safeParse(null, 'default')).toBe('default')
    expect(safeParse(undefined, 42)).toBe(42)
  })
})

describe('Serialize/Deserialize completeness', () => {
  it('round-trips all object types', () => {
    const bs = new BoardState()
    const p = bs.getPages()[0]
    bs.addStroke(p.id, { id: 's1', points: [0, 0, 10, 10], color: '#000', width: 2 })
    bs.addText(p.id, { id: 't1', text: 'Hi', x: 0, y: 0, fontSize: 20, color: '#000', fontFamily: 'sans-serif' })
    bs.addLatex(p.id, { id: 'l1', latex: 'x^2', x: 0, y: 0 })
    bs.addShape(p.id, { id: 'sh1', shapeType: 'rect', params: { x: 0, y: 0, w: 100, h: 50 }, color: '#f00', width: 2 })
    bs.addAnnotation(p.id, { id: 'a1', type: 'check', x: 0, y: 0, size: 30 })
    bs.addStickyNote(p.id, { id: 'sn1', x: 0, y: 0, width: 200, height: 150, text: 'Note', color: '#fff' })
    bs.addNotebook(p.id, { id: 'nb1', x: 0, y: 0, width: 400, height: 600, background: 'grid' })
    bs.addRuler(p.id, { id: 'r1', x: 0, y: 0, width: 300, rotation: 0, type: 'ruler' })
    bs.addConnector(p.id, { id: 'c1', fromId: 't1', toId: 'l1', color: '#333', width: 1 })
    bs.addFlowchartBlock(p.id, { id: 'fb1', blockType: 'process', text: 'Step', x: 0, y: 0, width: 140, height: 60, color: '#333' })

    const json = bs.serialize()
    const bs2 = new BoardState()
    bs2.deserialize(json)
    const p2 = bs2.getPages()[0]

    expect(p2.strokes.length).toBe(1)
    expect(p2.texts.length).toBe(1)
    expect(p2.latexObjects.length).toBe(1)
    expect(p2.shapes.length).toBe(1)
    expect(p2.annotations.length).toBe(1)
    expect(p2.stickyNotes.length).toBe(1)
    expect(p2.notebooks.length).toBe(1)
    expect(p2.rulers.length).toBe(1)
    expect(p2.connectors.length).toBe(1)
    expect(p2.flowchartBlocks.length).toBe(1)
  })
})
