import { beforeEach, describe, expect, it } from 'vitest'
import { buildConspectusFromBoard, escapeHtml } from '../services/ConspectusService'

const transcript = { fullText: '', segments: [], language: 'ru', durationSeconds: 120, wordCount: 0 }

function setBoardData(lessonId: string, pages: unknown[]) {
  localStorage.setItem(`board_${lessonId}`, JSON.stringify({ pages }))
}

describe('ConspectusService', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('empty board shows prompt to add material', () => {
    setBoardData('lesson-1', [{ pageNumber: 1, strokes: [], texts: [], latexObjects: [], shapes: [], annotations: [] }])

    const conspectus = buildConspectusFromBoard('Алгебра', transcript, [], 'lesson-1')

    expect(conspectus.markdown).toContain('Добавьте материал на доску')
  })

  it('board text appears in conspectus', () => {
    setBoardData('lesson-2', [{
      pageNumber: 1,
      strokes: [],
      texts: [{ y: 10, text: 'Квадратные уравнения', fontSize: 28 }],
      latexObjects: [],
      shapes: [],
      annotations: [],
    }])

    const conspectus = buildConspectusFromBoard('Алгебра', transcript, [], 'lesson-2')

    expect(conspectus.markdown).toContain('Квадратные уравнения')
  })

  it('latex formulas render inside $$...$$ blocks', () => {
    setBoardData('lesson-3', [{
      pageNumber: 1,
      strokes: [],
      texts: [],
      latexObjects: [{ y: 10, latex: 'x^2+5x+6=0' }],
      shapes: [],
      annotations: [],
    }])

    const conspectus = buildConspectusFromBoard('Алгебра', transcript, [], 'lesson-3')

    expect(conspectus.markdown).toContain('$$x^2+5x+6=0$$')
  })

  it('annotations add check-cross section to statistics', () => {
    setBoardData('lesson-4', [{
      pageNumber: 1,
      strokes: [],
      texts: [{ y: 10, text: 'Проверка', fontSize: 18 }],
      latexObjects: [],
      shapes: [],
      annotations: [{ type: 'check' }, { type: 'cross' }],
    }])

    const conspectus = buildConspectusFromBoard('Алгебра', transcript, [], 'lesson-4')

    expect(conspectus.markdown).toContain('Проверенные задачи')
  })

  it('escapeHtml blocks XSS-like tags', () => {
    expect(escapeHtml('<script>alert(1)</script>')).toBe('&lt;script&gt;alert(1)&lt;/script&gt;')
  })
})
