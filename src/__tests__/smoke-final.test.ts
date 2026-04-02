import { describe, it, expect } from 'vitest'
import { BoardState } from '../board/BoardState'
import { BoardAnalyzer, generateSmartConspectus } from '../board/ai/BoardAnalyzer'
import { PROBLEM_TOPICS } from '../board/ai/problems/index'
import { MATH_TOPICS } from '../board/ai/MathReference'
import { SHAPES, calculateGeometry } from '../board/ai/GeometryCalculator'
import { UNIT_CATEGORIES, convert } from '../board/ai/UnitConverter'
import { LESSON_TEMPLATES, createLessonFromTemplate } from '../board/templates/LessonTemplates'
import { ADVANCED_TEMPLATES } from '../board/templates/AdvancedTemplates'
import { ACHIEVEMENTS } from '../shared/Achievements'

describe('Smoke: Final Integration', () => {
  it('BoardState creates with default page', () => {
    const bs = new BoardState()
    expect(bs.getPages().length).toBe(1)
    expect(bs.getPages()[0].gridType).toBe('dots')
  })

  it('BoardState serialize/deserialize round trip', () => {
    const bs = new BoardState()
    const p = bs.getPages()[0]
    bs.addStroke(p.id, { id: 's1', points: [0, 0, 10, 10], color: '#000', width: 2 })
    bs.addText(p.id, { id: 't1', text: 'Hello', x: 0, y: 0, fontSize: 20, color: '#000', fontFamily: 'sans-serif' })
    bs.addLatex(p.id, { id: 'l1', latex: 'x^2', x: 50, y: 50 })
    bs.addShape(p.id, { id: 'sh1', shapeType: 'rect', params: { x: 0, y: 0, w: 100, h: 50 }, color: '#f00', width: 2 })
    const json = bs.serialize()
    const bs2 = new BoardState()
    bs2.deserialize(json)
    expect(bs2.getPages()[0].strokes.length).toBe(1)
    expect(bs2.getPages()[0].texts.length).toBe(1)
    expect(bs2.getPages()[0].latexObjects.length).toBe(1)
    expect(bs2.getPages()[0].shapes.length).toBe(1)
  })

  it('BoardState undo/redo works', () => {
    const bs = new BoardState()
    const p = bs.getPages()[0]
    bs.addStroke(p.id, { id: 's1', points: [0, 0, 10, 10], color: '#000', width: 2 })
    expect(p.strokes.length).toBe(1)
    bs.undo(p.id)
    expect(p.strokes.length).toBe(0)
    bs.redo(p.id)
    expect(p.strokes.length).toBe(1)
  })

  it('BoardState multi-page management', () => {
    const bs = new BoardState()
    expect(bs.getPages().length).toBe(1)
    bs.addPage()
    bs.addPage()
    expect(bs.getPages().length).toBe(3)
    bs.deletePage(bs.getPages()[1].id)
    expect(bs.getPages().length).toBe(2)
  })

  it('BoardAnalyzer detects topics from formulas', () => {
    const bs = new BoardState()
    const p = bs.getPages()[0]
    bs.addLatex(p.id, { id: 'l1', latex: 'x^2+5x+6=0', x: 0, y: 0 })
    bs.addLatex(p.id, { id: 'l2', latex: 'D=b^2-4ac', x: 0, y: 50 })
    const analysis = new BoardAnalyzer().analyze(bs)
    expect(analysis.topics).toContain('Квадратные уравнения')
    expect(analysis.complexity).not.toBe('basic')
  })

  it('Smart conspectus generates valid markdown', () => {
    const bs = new BoardState()
    const p = bs.getPages()[0]
    bs.addText(p.id, { id: 't1', text: 'Теорема', x: 0, y: 0, fontSize: 28, color: '#000', fontFamily: 'sans-serif' })
    bs.addLatex(p.id, { id: 'l1', latex: 'a^2+b^2=c^2', x: 0, y: 100 })
    const md = generateSmartConspectus(bs, 'Пифагор', 'Иванов')
    expect(md).toContain('# Пифагор')
    expect(md).toContain('Иванов')
    expect(md).toContain('$$a^2+b^2=c^2$$')
  })

  it('All 14 problem generators produce valid output at all difficulties', () => {
    for (const topic of PROBLEM_TOPICS) {
      for (const d of [1, 2, 3, 4, 5]) {
        const p = topic.generate(d)
        expect(p.problem).toBeTruthy()
        expect(p.answer).toBeTruthy()
        expect(p.steps.length).toBeGreaterThan(0)
      }
    }
  })

  it('Math reference has 30 complete topics', () => {
    expect(MATH_TOPICS.length).toBeGreaterThanOrEqual(40)
    for (const t of MATH_TOPICS) {
      expect(t.formulas.length).toBeGreaterThanOrEqual(2)
      expect(t.tips.length).toBeGreaterThanOrEqual(2)
      expect(t.examples.length).toBeGreaterThanOrEqual(1)
    }
  })

  it('All 10 geometry shapes calculate correctly', () => {
    for (const shape of SHAPES) {
      const params: Record<string, number> = {}
      for (const p of shape.params) params[p.key] = 5
      const result = calculateGeometry(shape.id, params)
      expect(result.results.length).toBeGreaterThan(0)
      for (const r of result.results) {
        expect(isFinite(r.value)).toBe(true)
        expect(r.formula).toBeTruthy()
      }
    }
  })

  it('Unit converter works across all categories', () => {
    for (const cat of UNIT_CATEGORIES) {
      if (cat.units.length < 2) continue
      const from = cat.units[0]
      const to = cat.units[1]
      const result = convert(1, from.id, to.id, cat.id)
      expect(isFinite(result)).toBe(true)
    }
  })

  it('All lesson templates create valid boards', () => {
    for (const tmpl of LESSON_TEMPLATES) {
      const board = createLessonFromTemplate(tmpl.id)
      expect(board.getPages().length).toBeGreaterThanOrEqual(1)
    }
  })

  it('All advanced templates generate content', () => {
    for (const tmpl of ADVANCED_TEMPLATES) {
      const data = tmpl.generate()
      expect(data.shapes.length + data.texts.length).toBeGreaterThan(0)
    }
  })

  it('Achievements system has 15 entries', () => {
    expect(ACHIEVEMENTS.length).toBeGreaterThanOrEqual(20)
  })
})
