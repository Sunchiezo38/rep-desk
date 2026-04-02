import { describe, it, expect } from 'vitest'
import { solveEquation, solveSystem, parseLinearEquation } from '../ai/EquationSolver'
import { calculateGeometry } from '../ai/GeometryCalculator'
import { convert } from '../ai/UnitConverter'
import { MATH_TOPICS } from '../ai/MathReference'

describe('EquationSolver', () => {
  it('solves linear equation', () => {
    const result = solveEquation('2x+6=0')
    expect(result.type).toBe('linear')
    expect(result.answer).toContain('-3')
  })

  it('solves quadratic with positive discriminant', () => {
    const result = solveEquation('1x^2-5x+6=0')
    expect(result.type).toBe('quadratic')
    expect(result.answer).toContain('2')
    expect(result.answer).toContain('3')
  })

  it('solves quadratic with zero discriminant', () => {
    const result = solveEquation('1x^2-4x+4=0')
    expect(result.type).toBe('quadratic')
    expect(result.answer).toContain('2')
  })

  it('handles expression evaluation', () => {
    const result = solveEquation('2^10')
    expect(result.type).toBe('expression')
    expect(result.answer).toBe('1024')
  })
})

describe('System of equations (Cramer)', () => {
  it('parses linear equation', () => {
    expect(parseLinearEquation('2x + 3y = 5')).toEqual({ a: 2, b: 3, c: 5 })
    expect(parseLinearEquation('x - y = 1')).toEqual({ a: 1, b: -1, c: 1 })
    expect(parseLinearEquation('-3x + 2y = -1')).toEqual({ a: -3, b: 2, c: -1 })
    expect(parseLinearEquation('3y = 6')).toEqual({ a: 0, b: 3, c: 6 })
  })

  it('solves a system of 2 equations', () => {
    const result = solveSystem('2x + 3y = 5', 'x - y = 1')
    expect(result.type).toBe('system')
    expect(result.answer).toContain('x')
    expect(result.answer).toContain('y')
  })

  it('handles D=0 (no unique solution)', () => {
    const result = solveSystem('x + y = 1', '2x + 2y = 3')
    expect(result.type).toBe('system')
    expect(result.steps.some(s => s.includes('D = 0') || s.includes('нет'))).toBe(true)
  })
})

describe('GeometryCalculator', () => {
  it('calculates rectangle', () => {
    const r = calculateGeometry('rectangle', { a: 5, b: 3 })
    expect(r.results.length).toBe(3)
    expect(r.results[0].value).toBe(15) // area
    expect(r.results[1].value).toBe(16) // perimeter
  })

  it('calculates circle', () => {
    const r = calculateGeometry('circle', { r: 10 })
    expect(r.results.length).toBeGreaterThanOrEqual(2)
    expect(r.results.find(x => x.name.includes('Площадь'))!.value).toBeCloseTo(Math.PI * 100, 2)
  })

  it('calculates cube', () => {
    const r = calculateGeometry('cube', { a: 4 })
    expect(r.results.find(x => x.name.includes('Объём'))!.value).toBe(64)
    expect(r.results.find(x => x.name.includes('Площадь'))!.value).toBe(96)
  })

  it('calculates right triangle', () => {
    const r = calculateGeometry('right_triangle', { a: 3, b: 4 })
    expect(r.results.find(x => x.name.includes('Гипотенуза'))!.value).toBe(5)
    expect(r.results.find(x => x.name.includes('Площадь'))!.value).toBe(6)
  })

  it('calculates triangle (Heron)', () => {
    const r = calculateGeometry('triangle', { a: 3, b: 4, c: 5 })
    expect(r.results.find(x => x.name.includes('Площадь'))!.value).toBe(6)
    expect(r.results.find(x => x.name.includes('Периметр'))!.value).toBe(12)
  })

  it('calculates trapezoid', () => {
    const r = calculateGeometry('trapezoid', { a: 5, b: 3, h: 4 })
    expect(r.results.find(x => x.name.includes('Площадь'))!.value).toBe(16)
  })

  it('calculates parallelogram', () => {
    const r = calculateGeometry('parallelogram', { a: 6, h: 3 })
    expect(r.results.find(x => x.name.includes('Площадь'))!.value).toBe(18)
  })

  it('calculates sphere', () => {
    const r = calculateGeometry('sphere', { r: 3 })
    expect(r.results.find(x => x.name.includes('Объём'))!.value).toBeCloseTo(4 * Math.PI * 27 / 3, 2)
    expect(r.results.find(x => x.name.includes('Площадь'))!.value).toBeCloseTo(4 * Math.PI * 9, 2)
  })

  it('calculates cylinder', () => {
    const r = calculateGeometry('cylinder', { r: 5, h: 10 })
    expect(r.results.find(x => x.name.includes('Объём'))!.value).toBeCloseTo(Math.PI * 25 * 10, 1)
  })

  it('calculates cone', () => {
    const r = calculateGeometry('cone', { r: 3, h: 4 })
    expect(r.results.find(x => x.name.includes('Объём'))!.value).toBeCloseTo(Math.PI * 9 * 4 / 3, 1)
    expect(r.results.find(x => x.name.includes('Образующая'))!.value).toBe(5)
  })
})

describe('UnitConverter', () => {
  it('converts cm to m', () => {
    expect(convert(100, 'cm', 'm', 'length')).toBeCloseTo(1, 5)
  })

  it('converts kg to g', () => {
    expect(convert(2, 'kg', 'g', 'mass')).toBeCloseTo(2000, 5)
  })

  it('converts degrees to radians', () => {
    expect(convert(180, 'deg', 'rad', 'angle')).toBeCloseTo(Math.PI, 5)
  })

  it('converts km/h to m/s', () => {
    expect(convert(36, 'kmh', 'ms', 'speed')).toBeCloseTo(10, 2)
  })
})

describe('MathReference', () => {
  it('has 30 topics', () => {
    expect(MATH_TOPICS.length).toBeGreaterThanOrEqual(40)
  })

  it('each topic has required fields', () => {
    for (const topic of MATH_TOPICS) {
      expect(topic.formulas.length).toBeGreaterThanOrEqual(2)
      expect(topic.tips.length).toBeGreaterThanOrEqual(2)
      expect(topic.examples.length).toBeGreaterThanOrEqual(1)
    }
  })
})
