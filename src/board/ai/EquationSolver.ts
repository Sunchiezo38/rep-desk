export interface SolveResult {
  type: 'linear' | 'quadratic' | 'expression' | 'system'
  steps: string[]
  answer: string
}

export interface SystemResult extends SolveResult {
  type: 'system'
  x?: number
  y?: number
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

/**
 * Parse a linear equation in the form "ax + by = c"
 * Handles: "2x + 3y = 5", "x - y = 1", "-3x + 2y = -1",
 *          "x + y = 5" (missing coefficients), "3y = 6" (no x), "2x = 4" (no y)
 */
export function parseLinearEquation(eq: string): { a: number; b: number; c: number } {
  const cleaned = eq.replace(/\s+/g, '')

  // Split on '='
  const eqParts = cleaned.split('=')
  if (eqParts.length !== 2) {
    throw new Error('Уравнение должно содержать знак "="')
  }

  const lhs = eqParts[0]
  const c = Number(eqParts[1])
  if (isNaN(c)) {
    throw new Error('Правая часть уравнения должна быть числом')
  }

  let a = 0
  let b = 0

  // Match all terms on LHS: optional sign, optional number, optional variable (x or y)
  // We process the string by extracting x-term, y-term coefficients
  // Strategy: use regex to find x and y terms

  // Find coefficient of x
  const xMatch = lhs.match(/([+-]?\d*\.?\d*)x/)
  if (xMatch) {
    const coefStr = xMatch[1]
    if (coefStr === '' || coefStr === '+') a = 1
    else if (coefStr === '-') a = -1
    else a = Number(coefStr)
  }

  // Find coefficient of y
  const yMatch = lhs.match(/([+-]?\d*\.?\d*)y/)
  if (yMatch) {
    const coefStr = yMatch[1]
    if (coefStr === '' || coefStr === '+') b = 1
    else if (coefStr === '-') b = -1
    else b = Number(coefStr)
  }

  return { a, b, c }
}

/**
 * Solve a system of two linear equations using Cramer's rule:
 *   a1*x + b1*y = c1
 *   a2*x + b2*y = c2
 */
export function solveSystem(eq1: string, eq2: string): SolveResult {
  const steps: string[] = []

  let parsed1: { a: number; b: number; c: number }
  let parsed2: { a: number; b: number; c: number }

  try {
    parsed1 = parseLinearEquation(eq1)
    parsed2 = parseLinearEquation(eq2)
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : 'Ошибка разбора уравнения'
    return { type: 'system', steps: [msg], answer: '?' }
  }

  const { a: a1, b: b1, c: c1 } = parsed1
  const { a: a2, b: b2, c: c2 } = parsed2

  steps.push(`Уравнение 1: ${a1}x + ${b1}y = ${c1}`)
  steps.push(`Уравнение 2: ${a2}x + ${b2}y = ${c2}`)
  steps.push('')

  const D = a1 * b2 - a2 * b1
  steps.push(`D = ${a1}·${b2} - ${a2}·${b1} = ${D}`)

  if (D === 0) {
    steps.push('D = 0 → система не имеет единственного решения')
    // Check if the system is inconsistent or has infinite solutions
    const Dx = c1 * b2 - c2 * b1
    const Dy = a1 * c2 - a2 * c1
    if (Dx === 0 && Dy === 0) {
      steps.push('Система имеет бесконечно много решений')
      return { type: 'system', steps, answer: 'Бесконечно много решений' }
    } else {
      steps.push('Система несовместна')
      return { type: 'system', steps, answer: 'Нет решений' }
    }
  }

  const Dx = c1 * b2 - c2 * b1
  const Dy = a1 * c2 - a2 * c1

  steps.push(`Dx = ${c1}·${b2} - ${c2}·${b1} = ${Dx}`)
  steps.push(`Dy = ${a1}·${c2} - ${a2}·${c1} = ${Dy}`)
  steps.push('')

  const x = Dx / D
  const y = Dy / D

  steps.push(`x = Dx / D = ${Dx} / ${D} = ${round(x)}`)
  steps.push(`y = Dy / D = ${Dy} / ${D} = ${round(y)}`)

  const result: SystemResult = {
    type: 'system',
    steps,
    answer: `x = ${round(x)}, y = ${round(y)}`,
    x,
    y,
  }

  return result
}
