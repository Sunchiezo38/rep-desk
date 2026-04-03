import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { BoardState } from '../BoardState'
import {
  computeSelectedBBox,
  getSelectedIdsInBox,
  moveSelectedObjects,
  useSelectionManager,
} from '../hooks/useSelectionManager'

function setup() {
  const boardState = new BoardState()
  const currentPageId = boardState.getPages()[0].id
  const currentPage = boardState.getPage(currentPageId)
  return { boardState, currentPageId, currentPage }
}

describe('selection and drag logic', () => {
  it('selectObject adds id to selectedIds', () => {
    const { boardState, currentPageId, currentPage } = setup()
    const { result } = renderHook(() =>
      useSelectionManager({ activeTool: 'select', boardState, currentPage, currentPageId }),
    )

    act(() => result.current.selectObject('obj-1'))

    expect(result.current.selectedIds).toEqual(['obj-1'])
  })

  it('deselectAll clears selectedIds', () => {
    const { boardState, currentPageId, currentPage } = setup()
    const { result } = renderHook(() =>
      useSelectionManager({ activeTool: 'select', boardState, currentPage, currentPageId }),
    )

    act(() => {
      result.current.selectObject('obj-1')
      result.current.deselectAll()
    })

    expect(result.current.selectedIds).toEqual([])
  })

  it('group drag moves all selected text objects by dx/dy', () => {
    const { boardState, currentPageId, currentPage } = setup()
    boardState.addText(currentPageId, { id: 't1', text: 'A', x: 10, y: 20, fontSize: 16, color: '#000', fontFamily: 'sans-serif' })
    boardState.addText(currentPageId, { id: 't2', text: 'B', x: 30, y: 40, fontSize: 16, color: '#000', fontFamily: 'sans-serif' })

    const moved = moveSelectedObjects(currentPage, ['t1', 't2'], 5, 7, boardState, currentPageId)

    expect(moved).toBe(true)
    expect(boardState.getPage(currentPageId)?.texts.map(t => ({ id: t.id, x: t.x, y: t.y }))).toEqual([
      { id: 't1', x: 15, y: 27 },
      { id: 't2', x: 35, y: 47 },
    ])
  })

  it('drag stroke shifts all points', () => {
    const { boardState, currentPageId, currentPage } = setup()
    boardState.addStroke(currentPageId, { id: 's1', points: [0, 0, 10, 10, 20, 20], color: '#000', width: 2 })

    moveSelectedObjects(currentPage, ['s1'], 3, 4, boardState, currentPageId)

    expect(boardState.getPage(currentPageId)?.strokes[0].points).toEqual([3, 4, 13, 14, 23, 24])
  })

  it('drag text shifts x and y', () => {
    const { boardState, currentPageId, currentPage } = setup()
    boardState.addText(currentPageId, { id: 't1', text: 'A', x: 10, y: 20, fontSize: 16, color: '#000', fontFamily: 'sans-serif' })

    moveSelectedObjects(currentPage, ['t1'], 12, -5, boardState, currentPageId)

    expect(boardState.getPage(currentPageId)?.texts[0]).toMatchObject({ x: 22, y: 15 })
  })

  it('drag + undo returns text to original position', () => {
    const { boardState, currentPageId, currentPage } = setup()
    boardState.addText(currentPageId, { id: 't1', text: 'A', x: 10, y: 20, fontSize: 16, color: '#000', fontFamily: 'sans-serif' })

    moveSelectedObjects(currentPage, ['t1'], 5, 5, boardState, currentPageId)
    boardState.undo(currentPageId)

    expect(boardState.getPage(currentPageId)?.texts[0]).toMatchObject({ x: 10, y: 20 })
  })

  it('selection box picks objects inside bounding box', () => {
    const { boardState, currentPageId } = setup()
    boardState.addText(currentPageId, { id: 'inside', text: 'A', x: 20, y: 20, fontSize: 16, color: '#000', fontFamily: 'sans-serif' })
    boardState.addText(currentPageId, { id: 'outside', text: 'B', x: 220, y: 220, fontSize: 16, color: '#000', fontFamily: 'sans-serif' })

    const ids = getSelectedIdsInBox(boardState.getPage(currentPageId), { x: 0, y: 0, w: 100, h: 100 })

    expect(ids).toEqual(['inside'])
  })

  it('computeSelectedBBox returns bbox for selected annotations and text', () => {
    const { boardState, currentPageId } = setup()
    boardState.addText(currentPageId, { id: 't1', text: 'A', x: 20, y: 30, fontSize: 16, color: '#000', fontFamily: 'sans-serif' })
    boardState.addAnnotation(currentPageId, { id: 'a1', type: 'check', x: 70, y: 90, size: 20 })

    const bbox = computeSelectedBBox(boardState.getPage(currentPageId), ['t1', 'a1'])

    expect(bbox).toEqual({ x: 20, y: 30, w: 50, h: 60 })
  })

  it('tool change resets selection state', () => {
    const { boardState, currentPageId, currentPage } = setup()
    const { result, rerender } = renderHook(
      ({ activeTool }) => useSelectionManager({ activeTool, boardState, currentPage, currentPageId }),
      { initialProps: { activeTool: 'select' } },
    )

    act(() => result.current.selectObject('obj-1'))
    rerender({ activeTool: 'pen' })

    expect(result.current.selectedIds).toEqual([])
    expect(result.current.selectionBox).toBeNull()
  })

  it('finishSelectionBox returns ids and keeps single selectedId in sync', () => {
    const { boardState, currentPageId, currentPage } = setup()
    boardState.addText(currentPageId, { id: 't1', text: 'A', x: 10, y: 10, fontSize: 16, color: '#000', fontFamily: 'sans-serif' })
    const { result } = renderHook(() =>
      useSelectionManager({ activeTool: 'select', boardState, currentPage: boardState.getPage(currentPageId), currentPageId }),
    )

    act(() => {
      result.current.startSelectionBox({ x: 0, y: 0 })
      result.current.updateSelectionBox({ x: 50, y: 50 })
    })
    let ids: string[] = []
    act(() => {
      ids = result.current.finishSelectionBox()
    })

    expect(ids).toEqual(['t1'])
    expect(result.current.selectedId).toBe('t1')
  })
})
