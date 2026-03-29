import { describe, it, expect } from 'vitest'
import { BoardState } from '../BoardState'

describe('BoardState', () => {
  it('creates with one page', () => {
    const bs = new BoardState()
    expect(bs.getPages()).toHaveLength(1)
    expect(bs.getPages()[0].pageNumber).toBe(1)
  })

  it('addStroke adds stroke to page', () => {
    const bs = new BoardState()
    const pageId = bs.getPages()[0].id
    bs.addStroke(pageId, { id: 's1', points: [0, 0, 10, 10], color: '#000', width: 2 })
    expect(bs.getPage(pageId)!.strokes).toHaveLength(1)
    expect(bs.getPage(pageId)!.strokes[0].id).toBe('s1')
  })

  it('removeStroke removes stroke', () => {
    const bs = new BoardState()
    const pageId = bs.getPages()[0].id
    bs.addStroke(pageId, { id: 's1', points: [0, 0, 10, 10], color: '#000', width: 2 })
    bs.removeStroke(pageId, 's1')
    expect(bs.getPage(pageId)!.strokes).toHaveLength(0)
  })

  it('undo reverts last action', () => {
    const bs = new BoardState()
    const pageId = bs.getPages()[0].id
    bs.addStroke(pageId, { id: 's1', points: [0, 0], color: '#000', width: 1 })
    expect(bs.getPage(pageId)!.strokes).toHaveLength(1)
    bs.undo(pageId)
    expect(bs.getPage(pageId)!.strokes).toHaveLength(0)
  })

  it('redo re-applies undone action', () => {
    const bs = new BoardState()
    const pageId = bs.getPages()[0].id
    bs.addStroke(pageId, { id: 's1', points: [0, 0], color: '#000', width: 1 })
    bs.undo(pageId)
    bs.redo(pageId)
    expect(bs.getPage(pageId)!.strokes).toHaveLength(1)
  })

  it('addPage creates new page', () => {
    const bs = new BoardState()
    bs.addPage()
    expect(bs.getPages()).toHaveLength(2)
    expect(bs.getPages()[1].pageNumber).toBe(2)
  })

  it('deletePage removes page', () => {
    const bs = new BoardState()
    bs.addPage()
    const id = bs.getPages()[1].id
    bs.deletePage(id)
    expect(bs.getPages()).toHaveLength(1)
  })

  it('deletePage fails on last page', () => {
    const bs = new BoardState()
    const id = bs.getPages()[0].id
    expect(bs.deletePage(id)).toBe(false)
    expect(bs.getPages()).toHaveLength(1)
  })

  it('serialize/deserialize preserves all data', () => {
    const bs = new BoardState()
    const pageId = bs.getPages()[0].id
    bs.addStroke(pageId, { id: 's1', points: [1, 2, 3, 4], color: '#f00', width: 3 })
    bs.addText(pageId, { id: 't1', text: 'hello', x: 10, y: 20, fontSize: 14, color: '#000', fontFamily: 'sans-serif' })
    bs.addLatex(pageId, { id: 'l1', latex: 'x^2', x: 50, y: 60 })

    const data = bs.serialize()
    const bs2 = new BoardState()
    bs2.deserialize(data)

    expect(bs2.getPage(pageId)!.strokes).toHaveLength(1)
    expect(bs2.getPage(pageId)!.texts).toHaveLength(1)
    expect(bs2.getPage(pageId)!.latexObjects).toHaveLength(1)
    expect(bs2.getPage(pageId)!.texts[0].text).toBe('hello')
  })

  it('addText/removeText', () => {
    const bs = new BoardState()
    const pageId = bs.getPages()[0].id
    bs.addText(pageId, { id: 't1', text: 'test', x: 0, y: 0, fontSize: 14, color: '#000', fontFamily: 'serif' })
    expect(bs.getPage(pageId)!.texts).toHaveLength(1)
    bs.removeText(pageId, 't1')
    expect(bs.getPage(pageId)!.texts).toHaveLength(0)
  })

  it('addShape/removeShape', () => {
    const bs = new BoardState()
    const pageId = bs.getPages()[0].id
    bs.addShape(pageId, { id: 'sh1', shapeType: 'rect', params: { x: 0, y: 0, w: 100, h: 50 }, color: '#000', width: 1 })
    expect(bs.getPage(pageId)!.shapes).toHaveLength(1)
    bs.removeShape(pageId, 'sh1')
    expect(bs.getPage(pageId)!.shapes).toHaveLength(0)
  })

  it('canUndo/canRedo', () => {
    const bs = new BoardState()
    const pageId = bs.getPages()[0].id
    expect(bs.canUndo(pageId)).toBe(false)
    expect(bs.canRedo(pageId)).toBe(false)
    bs.addStroke(pageId, { id: 's1', points: [0, 0], color: '#000', width: 1 })
    expect(bs.canUndo(pageId)).toBe(true)
    bs.undo(pageId)
    expect(bs.canRedo(pageId)).toBe(true)
  })
})
