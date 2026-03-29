export interface SolveResult {
  type: 'linear' | 'quadratic' | 'expression'
  steps: string[]
  answer: string
}

export function solveEquation(input: string): SolveResult {
  const trimmed = input.trim().replace(/\s+/g, '')

  // Try quadratic: ax^2 + bx + c = 0
  const quadMatch = trimmed.match(/^([+-]?\d*\.?\d*)x\^?2([+-]\d*\.?\d*)x([+-]\d*\.?\d*)=0$/)
  if (quadMatch) {
    const a = parseCoeff(quadMatch[1]) || 1
    const b = parseCoeff(quadMatch[2])
    const c = parseCoeff(quadMatch[3])
    return solveQuadratic(a, b, c)
  }

  // Simpler quadratic: ax^2 + bx + c = 0 with spaces
  const q2 = input.replace(/\s/g, '')
  const q2Match = q2.match(/^([+-]?\d*\.?\d*)?x[\^²]2?([+-]\d*\.?\d*)?x([+-]\d*\.?\d*)=0$/)
  if (q2Match) {
    const a = parseCoeff(q2Match[1]) || 1
    const b = parseCoeff(q2Match[2]) || 0
    const c = parseCoeff(q2Match[3]) || 0
    return solveQuadratic(a, b, c)
  }

  // Linear: ax + b = 0
  const linMatch = trimmed.match(/^([+-]?\d*\.?\d*)x([+-]\d*\.?\d*)=0$/)
  if (linMatch) {
    const a = parseCoeff(linMatch[1]) || 1
    const b = parseCoeff(linMatch[2])
    return solveLinear(a, b)
  }

  // Expression evaluation
  try {
    const expr = trimmed
      .replace(/\^/g, '**')
      .replace(/sqrt\(/g, 'Math.sqrt(')
      .replace(/sin\(/g, 'Math.sin(')
      .replace(/cos\(/g, 'Math.cos(')
      .replace(/\bpi\b/g, 'Math.PI')
    // eslint-disable-next-line no-new-func
    const result = new Function(`return ${expr}`)() as number
    return {
      type: 'expression',
      steps: [`${input} = ${result}`],
      answer: String(result),
    }
  } catch {
    return { type: 'expression', steps: ['Не удалось разобрать выражение'], answer: '?' }
  }
}

function parseCoeff(s: string | undefined): number {
  if (!s || s === '' || s === '+') return 1
  if (s === '-') return -1
  return Number(s)
}

function solveQuadratic(a: number, b: number, c: number): SolveResult {
  const steps: string[] = []
  steps.push(`${a}x² + ${b}x + ${c} = 0`)
  const D = b * b - 4 * a * c
  steps.push(`D = ${b}² - 4·${a}·${c} = ${D}`)

  if (D > 0) {
    const x1 = (-b + Math.sqrt(D)) / (2 * a)
    const x2 = (-b - Math.sqrt(D)) / (2 * a)
    steps.push(`x₁ = (-${b} + √${D}) / (2·${a}) = ${round(x1)}`)
    steps.push(`x₂ = (-${b} - √${D}) / (2·${a}) = ${round(x2)}`)
    return { type: 'quadratic', steps, answer: `x₁ = ${round(x1)}, x₂ = ${round(x2)}` }
  } else if (D === 0) {
    const x = -b / (2 * a)
    steps.push(`x = -${b} / (2·${a}) = ${round(x)}`)
    return { type: 'quadratic', steps, answer: `x = ${round(x)}` }
  } else {
    steps.push('D < 0 → действительных корней нет')
    return { type: 'quadratic', steps, answer: 'Нет действительных корней' }
  }
}

function solveLinear(a: number, b: number): SolveResult {
  const steps: string[] = []
  steps.push(`${a}x + ${b} = 0`)
  const x = -b / a
  steps.push(`x = -${b} / ${a} = ${round(x)}`)
  return { type: 'linear', steps, answer: `x = ${round(x)}` }
}

function round(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(4).replace(/0+$/, '').replace(/\.$/, '')
}
