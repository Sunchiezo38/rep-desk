import { describe, it, expect } from 'vitest'
import { solveEquation } from '../ai/EquationSolver'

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
