import { describe, it, expect } from 'vitest'
import { BoardState } from '../BoardState'
import { solveQuadraticInequality } from '../ai/EquationSolver'
import { calculateGeometry, SHAPES } from '../ai/GeometryCalculator'
import { PROBLEM_TOPICS } from '../ai/problems/index'
import { MATH_TOPICS } from '../ai/MathReference'
import { assessLessonQuality } from '../ai/BoardAnalyzer'

// ── Quadratic Inequality ──
describe('Quadratic Inequality Solver', () => {
  it('solves x^2-5x+6>0', () => {
    const r = solveQuadraticInequality('x^2-5x+6>0')
    expect(r.type).toBe('inequality')
    expect(r.steps.length).toBeGreaterThan(0)
    expect(r.answer).toBeTruthy()
  })

  it('solves -x^2+4>=0', () => {
    const r = solveQuadraticInequality('-x^2+4>=0')
    expect(r.type).toBe('inequality')
    expect(r.answer).toBeTruthy()
  })

  it('handles no real roots', () => {
    const r = solveQuadraticInequality('x^2+1>0')
    expect(r.type).toBe('inequality')
    // x^2+1 is always >0, so answer should indicate all x
    expect(r.answer).toBeTruthy()
  })
})

// ── Geometry 15 shapes ──
describe('Geometry Calculator 15 shapes', () => {
  it('has 15 shapes', () => {
    expect(SHAPES.length).toBe(15)
  })

  it('hexagon calculates correctly', () => {
    const r = calculateGeometry('hexagon', { a: 4 })
    expect(r.results.length).toBeGreaterThanOrEqual(2)
    expect(r.results[0].value).toBeGreaterThan(0)
  })

  it('sector calculates correctly', () => {
    const r = calculateGeometry('sector', { r: 10, angle: 90 })
    expect(r.results.find(x => x.name.includes('Площадь'))!.value).toBeCloseTo(Math.PI * 100 / 4, 1)
  })

  it('truncated cone calculates correctly', () => {
    const r = calculateGeometry('truncated_cone', { R: 5, r: 3, h: 4 })
    expect(r.results.find(x => x.name.includes('Объём'))!.value).toBeGreaterThan(0)
  })

  it('all 15 shapes return valid results', () => {
    for (const shape of SHAPES) {
      const params: Record<string, number> = {}
      for (const p of shape.params) params[p.key] = 5
      const result = calculateGeometry(shape.id, params)
      expect(result.results.length).toBeGreaterThan(0)
      for (const r of result.results) {
        expect(isFinite(r.value)).toBe(true)
      }
    }
  })
})

// ── Combinatorics generator ──
describe('Combinatorics Problem Generator', () => {
  const topic = PROBLEM_TOPICS.find(t => t.id === 'combinatorics')

  it('exists in problem topics', () => {
    expect(topic).toBeDefined()
  })

  it('generates valid problems at all difficulties', () => {
    for (let d = 1; d <= 5; d++) {
      const p = topic!.generate(d)
      expect(p.problem).toBeTruthy()
      expect(p.answer).toBeTruthy()
      expect(p.steps.length).toBeGreaterThan(0)
    }
  })
})

// ── Math Reference 40 topics ──
describe('Math Reference 40 topics', () => {
  it('has 40 topics', () => {
    expect(MATH_TOPICS.length).toBeGreaterThanOrEqual(40)
  })

  it('new topics have required fields', () => {
    const newTopics = MATH_TOPICS.slice(30) // topics 31-40
    for (const t of newTopics) {
      expect(t.formulas.length).toBeGreaterThanOrEqual(2)
      expect(t.tips.length).toBeGreaterThanOrEqual(2)
      expect(t.examples.length).toBeGreaterThanOrEqual(1)
    }
  })
})

// ── Lesson Quality Score ──
describe('Lesson Quality Score', () => {
  it('empty board gets low score', () => {
    const bs = new BoardState()
    const q = assessLessonQuality(bs)
    expect(q.score).toBeLessThan(30)
    expect(q.recommendations.length).toBeGreaterThan(0)
  })

  it('well-structured board gets high score', () => {
    const bs = new BoardState()
    const p = bs.getPages()[0]
    // Theory
    bs.addText(p.id, { id: 't1', text: 'Квадратные уравнения', x: 100, y: 50, fontSize: 28, color: '#000', fontFamily: 'sans-serif' })
    bs.addText(p.id, { id: 't2', text: 'Пример решения', x: 100, y: 100, fontSize: 16, color: '#000', fontFamily: 'sans-serif' })
    bs.addText(p.id, { id: 't3', text: 'Шаг 1: Определить a, b, c', x: 100, y: 130, fontSize: 16, color: '#000', fontFamily: 'sans-serif' })
    // Formulas
    bs.addLatex(p.id, { id: 'l1', latex: 'D=b^2-4ac', x: 100, y: 200 })
    bs.addLatex(p.id, { id: 'l2', latex: 'x=\\frac{-b\\pm\\sqrt{D}}{2a}', x: 100, y: 280 })
    // Annotations
    bs.addAnnotation(p.id, { id: 'a1', type: 'check', x: 300, y: 200, size: 30 })
    // Shapes
    bs.addShape(p.id, { id: 'sh1', shapeType: 'rect', params: { x: 50, y: 40, w: 400, h: 350 }, color: '#3b82f6', width: 2 })
    bs.addShape(p.id, { id: 'sh2', shapeType: 'line', params: { x1: 50, y1: 180, x2: 450, y2: 180 }, color: '#999', width: 1 })
    // Strokes
    for (let i = 0; i < 5; i++) bs.addStroke(p.id, { id: `s${i}`, points: [100+i*20, 300, 120+i*20, 320], color: '#000', width: 2 })
    // 3 pages
    bs.addPage()
    bs.addPage()

    const q = assessLessonQuality(bs)
    expect(q.score).toBeGreaterThan(60)
    expect(q.completeness).toBeGreaterThan(0)
    expect(q.structure).toBeGreaterThan(0)
    expect(q.engagement).toBeGreaterThan(0)
  })

  it('partial board gets medium score', () => {
    const bs = new BoardState()
    const p = bs.getPages()[0]
    bs.addText(p.id, { id: 't1', text: 'Тема', x: 100, y: 50, fontSize: 28, color: '#000', fontFamily: 'sans-serif' })
    bs.addLatex(p.id, { id: 'l1', latex: 'x^2', x: 100, y: 100 })
    const q = assessLessonQuality(bs)
    expect(q.score).toBeGreaterThan(10)
    expect(q.score).toBeLessThan(80)
  })
})

// ── BoardState Table CRUD ──
describe('BoardState Table CRUD', () => {
  it('adds and removes table', () => {
    const bs = new BoardState()
    const p = bs.getPages()[0]
    bs.addTable(p.id, { id: 'tbl1', x: 100, y: 100, rows: 3, cols: 3, cells: [['a','b','c'],['d','e','f'],['g','h','i']], width: 300, height: 150, color: '#333' })
    expect(p.tables.length).toBe(1)
    bs.removeTable(p.id, 'tbl1')
    expect(p.tables.length).toBe(0)
  })

  it('undo/redo table', () => {
    const bs = new BoardState()
    const p = bs.getPages()[0]
    bs.addTable(p.id, { id: 'tbl1', x: 0, y: 0, rows: 2, cols: 2, cells: [['1','2'],['3','4']], width: 200, height: 100, color: '#000' })
    bs.undo(p.id)
    expect(p.tables.length).toBe(0)
    bs.redo(p.id)
    expect(p.tables.length).toBe(1)
  })
})

// ── BoardState VoiceNote + Frame CRUD ──
describe('BoardState VoiceNote + Frame CRUD', () => {
  it('adds and removes voice note', () => {
    const bs = new BoardState()
    const p = bs.getPages()[0]
    bs.addVoiceNote(p.id, { id: 'vn1', x: 0, y: 0, audioDataUrl: 'data:audio/wav;base64,...', duration: 10 })
    expect(p.voiceNotes.length).toBe(1)
    bs.removeVoiceNote(p.id, 'vn1')
    expect(p.voiceNotes.length).toBe(0)
  })

  it('adds and removes frame', () => {
    const bs = new BoardState()
    const p = bs.getPages()[0]
    bs.addFrame(p.id, { id: 'fr1', frameType: 'important', x: 0, y: 0, width: 200, height: 100, text: 'Important!' })
    expect(p.frames.length).toBe(1)
    bs.removeFrame(p.id, 'fr1')
    expect(p.frames.length).toBe(0)
  })
})

// ── Achievements 20 ── (count verified in other test files)
