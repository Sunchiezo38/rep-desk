import { describe, it, expect } from 'vitest'
import { PROBLEM_TOPICS } from '../ai/problems/index'
import { MATH_TOPICS } from '../ai/MathReference'
import { SHAPES, calculateGeometry } from '../ai/GeometryCalculator'
import { generateSimilarProblems } from '../ai/HomeworkGenerator'
import { BoardState } from '../BoardState'

// ── All 25 problem generators ──
describe('All 25 problem generators', () => {
  for (const topic of PROBLEM_TOPICS) {
    it(`${topic.name} generates valid problems at all 5 difficulties`, () => {
      for (let d = 1; d <= 5; d++) {
        const p = topic.generate(d)
        expect(p.problem).toBeTruthy()
        expect(p.answer).toBeTruthy()
        expect(p.steps.length).toBeGreaterThan(0)
      }
    })
  }
})

// ── New generators specific tests ──
describe('Stereometry generator', () => {
  const gen = PROBLEM_TOPICS.find(t => t.id === 'stereometry')!
  it('d=1 cube volume', () => {
    const p = gen.generate(1)
    expect(p.topic).toBe('Стереометрия')
    expect(p.problem).toContain('куб')
  })
  it('d=3 cylinder', () => {
    const p = gen.generate(3)
    expect(p.topic).toBe('Стереометрия')
  })
  it('generates 100 problems without crash', () => {
    for (let i = 0; i < 100; i++) gen.generate(1 + (i % 5))
  })
})

describe('Coordinate Geometry generator', () => {
  const gen = PROBLEM_TOPICS.find(t => t.id === 'coord_geometry')!
  it('d=1 distance', () => {
    const p = gen.generate(1)
    expect(p.problem).toBeTruthy()
  })
  it('d=2 midpoint', () => {
    const p = gen.generate(2)
    expect(p.answer).toBeTruthy()
  })
  it('d=5 area', () => {
    const p = gen.generate(5)
    expect(p.steps.length).toBeGreaterThan(0)
  })
})

describe('Cubic Equations generator', () => {
  const gen = PROBLEM_TOPICS.find(t => t.id === 'cubic')!
  it('d=1 simple cube root', () => {
    const p = gen.generate(1)
    expect(p.answer).toContain('$')
  })
  it('d=3 factor out x', () => {
    const p = gen.generate(3)
    expect(p.steps.length).toBeGreaterThan(0)
  })
})

// ── Geometry Calculator 15 shapes ──
describe('Geometry Calculator 15 shapes verification', () => {
  it('has exactly 15 shapes', () => {
    expect(SHAPES.length).toBe(15)
  })

  for (const shape of SHAPES) {
    it(`${shape.name} calculates without error`, () => {
      const params: Record<string, number> = {}
      for (const p of shape.params) params[p.key] = 5
      const result = calculateGeometry(shape.id, params)
      expect(result.results.length).toBeGreaterThan(0)
      for (const r of result.results) {
        expect(isFinite(r.value)).toBe(true)
        expect(r.value).toBeGreaterThan(0)
      }
    })
  }
})

// ── Math Reference 50 topics ──
describe('Math Reference 50 topics', () => {
  it('has exactly 50 topics', () => {
    expect(MATH_TOPICS.length).toBe(50)
  })

  it('all topics have required content', () => {
    for (const t of MATH_TOPICS) {
      expect(t.id).toBeTruthy()
      expect(t.name).toBeTruthy()
      expect(t.formulas.length).toBeGreaterThanOrEqual(2)
      expect(t.tips.length).toBeGreaterThanOrEqual(2)
      expect(t.examples.length).toBeGreaterThanOrEqual(1)
    }
  })

  it('new topics (41-50) have valid content', () => {
    const newTopics = MATH_TOPICS.slice(40)
    expect(newTopics.length).toBe(10)
    for (const t of newTopics) {
      expect(t.formulas.length).toBeGreaterThanOrEqual(2)
    }
  })
})

// ── Similar Problems ──
describe('Similar Problems generator', () => {
  it('generates from board with quadratic formula', () => {
    const bs = new BoardState()
    const p = bs.getPages()[0]
    bs.addLatex(p.id, { id: 'l1', latex: 'x^2 - 5x + 6 = 0', x: 0, y: 0 })
    const problems = generateSimilarProblems(bs, 3)
    expect(problems.length).toBe(3)
  })

  it('falls back when no matching formulas', () => {
    const bs = new BoardState()
    const problems = generateSimilarProblems(bs, 3)
    expect(problems.length).toBe(3) // should use fallback
  })
})
