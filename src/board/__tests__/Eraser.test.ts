import { describe, expect, it } from 'vitest'
import { BoardState } from '../BoardState'
import { applyEraserHits, getEraserHitNames } from '../hooks/useEraserManager'

function createStage(hitMap: Record<string, string | null>) {
  return {
    getIntersection: ({ x, y }: { x: number; y: number }) => {
      const key = `${x},${y}`
      const name = hitMap[key]
      if (!name) return null
      return { name: () => name }
    },
  } as never
}

describe('eraser helpers', () => {
  it('single point hit removes stroke', () => {
    const board = new BoardState()
    const pageId = board.getPages()[0].id
    board.addStroke(pageId, { id: 's1', points: [0, 0], color: '#000', width: 1 })

    const removed = applyEraserHits(['stroke-s1'], board, pageId)

    expect(removed).toBe(true)
    expect(board.getPage(pageId)?.strokes).toHaveLength(0)
  })

  it('multi-point samples cover area and deduplicate hits', () => {
    const stage = createStage({
      '100,100': 'stroke-s1',
      '90,100': 'stroke-s1',
      '110,100': 'stroke-s1',
      '100,90': 'stroke-s1',
      '100,110': 'stroke-s1',
    })

    const hits = getEraserHitNames(stage, 100, 100, 10, 1)

    expect(hits).toEqual(['stroke-s1'])
  })

  it('miss removes nothing', () => {
    const board = new BoardState()
    const pageId = board.getPages()[0].id
    board.addStroke(pageId, { id: 's1', points: [0, 0], color: '#000', width: 1 })

    const removed = applyEraserHits([], board, pageId)

    expect(removed).toBe(false)
    expect(board.getPage(pageId)?.strokes).toHaveLength(1)
  })

  it('sticker hit with stk- prefix removes sticker', () => {
    const board = new BoardState()
    const pageId = board.getPages()[0].id
    board.addSticker(pageId, { id: 'st1', emoji: '⭐', x: 0, y: 0, size: 24 })

    applyEraserHits(['stk-st1'], board, pageId)

    expect(board.getPage(pageId)?.stickers).toHaveLength(0)
  })

  it('latex overlay names are ignored by eraser removal', () => {
    const board = new BoardState()
    const pageId = board.getPages()[0].id
    board.addLatex(pageId, { id: 'l1', latex: 'x^2', x: 0, y: 0 })

    const removed = applyEraserHits(['latex-l1'], board, pageId)

    expect(removed).toBe(true)
    expect(board.getPage(pageId)?.latexObjects).toHaveLength(1)
  })
})
