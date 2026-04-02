export interface SolveResult {
  type: 'linear' | 'quadratic' | 'expression' | 'system' | 'inequality'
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

export function solveQuadraticInequality(input: string): SolveResult {
  const trimmed = input.replace(/\s+/g, '')

  // Match patterns like: ax^2+bx+c>0, 2x^2-3x+1<=0, -x^2+4>=0
  const m = trimmed.match(
    /^([+-]?\d*\.?\d*)x[\^²]2?([+-]\d*\.?\d*)?x([+-]\d*\.?\d*)(>=|<=|>|<)0$/,
  )
  if (!m) {
    // Try pattern without x-term: ax^2+c>0
    const m2 = trimmed.match(
      /^([+-]?\d*\.?\d*)x[\^²]2?([+-]\d*\.?\d*)(>=|<=|>|<)0$/,
    )
    if (m2) {
      const a = parseCoeff(m2[1]) || 1
      const c = parseCoeff(m2[2])
      const sign = m2[3] as '>' | '<' | '>=' | '<='
      return solveQuadIneq(a, 0, c, sign)
    }
    return { type: 'inequality', steps: ['Не удалось разобрать неравенство'], answer: '?' }
  }

  const a = parseCoeff(m[1]) || 1
  const b = parseCoeff(m[2]) || 0
  const c = parseCoeff(m[3])
  const sign = m[4] as '>' | '<' | '>=' | '<='

  return solveQuadIneq(a, b, c, sign)
}

function solveQuadIneq(
  a: number,
  b: number,
  c: number,
  sign: '>' | '<' | '>=' | '<=',
): SolveResult {
  const steps: string[] = []
  steps.push(`${a}x² + ${b}x + ${c} ${sign} 0`)

  const D = b * b - 4 * a * c
  steps.push(`D = ${b}² − 4·${a}·${c} = ${D}`)

  const strict = sign === '>' || sign === '<'
  const wantPositive = sign === '>' || sign === '>='

  if (D < 0) {
    // No real roots — sign of the quadratic equals sign of a everywhere
    steps.push('D < 0 → действительных корней нет')
    const alwaysPositive = a > 0
    if ((wantPositive && alwaysPositive) || (!wantPositive && !alwaysPositive)) {
      steps.push('Выражение всегда имеет нужный знак')
      return { type: 'inequality', steps, answer: 'x ∈ (-∞, +∞)' }
    } else {
      steps.push('Выражение никогда не принимает нужный знак')
      return { type: 'inequality', steps, answer: '∅ (нет решений)' }
    }
  }

  if (D === 0) {
    const x0 = -b / (2 * a)
    steps.push(`D = 0, x₀ = ${round(x0)}`)
    // Quadratic touches zero at x0, has sign of a everywhere else
    const alwaysPositive = a > 0
    if (wantPositive && alwaysPositive) {
      const answer = strict
        ? `x ∈ (-∞, ${round(x0)}) ∪ (${round(x0)}, +∞)`
        : 'x ∈ (-∞, +∞)'
      steps.push(strict ? `Выражение = 0 только при x = ${round(x0)}` : 'Выражение ≥ 0 всюду')
      return { type: 'inequality', steps, answer }
    }
    if (!wantPositive && !alwaysPositive) {
      const answer = strict
        ? `x ∈ (-∞, ${round(x0)}) ∪ (${round(x0)}, +∞)`
        : 'x ∈ (-∞, +∞)'
      steps.push(strict ? `Выражение = 0 только при x = ${round(x0)}` : 'Выражение ≤ 0 всюду')
      return { type: 'inequality', steps, answer }
    }
    if (!wantPositive && alwaysPositive) {
      const answer = strict ? '∅ (нет решений)' : `x = ${round(x0)}`
      steps.push(strict ? 'Выражение > 0 всюду, кроме x₀' : `Выражение = 0 только при x = ${round(x0)}`)
      return { type: 'inequality', steps, answer }
    }
    // wantPositive && !alwaysPositive
    const answer = strict ? '∅ (нет решений)' : `x = ${round(x0)}`
    steps.push(strict ? 'Выражение < 0 всюду, кроме x₀' : `Выражение = 0 только при x = ${round(x0)}`)
    return { type: 'inequality', steps, answer }
  }

  // D > 0: two distinct roots
  let x1 = (-b - Math.sqrt(D)) / (2 * a)
  let x2 = (-b + Math.sqrt(D)) / (2 * a)
  if (x1 > x2) [x1, x2] = [x2, x1]

  steps.push(`x₁ = ${round(x1)}, x₂ = ${round(x2)}`)
  steps.push(`Парабола ветвями ${a > 0 ? 'вверх (a > 0)' : 'вниз (a < 0)'}`)

  const openL = strict ? '(' : '['
  const closeR = strict ? ')' : ']'

  // a > 0: positive outside roots, negative inside
  // a < 0: positive inside roots, negative outside
  if ((wantPositive && a > 0) || (!wantPositive && a < 0)) {
    // Outside roots
    const answer = `x ∈ ${strict ? '(' : '('}−∞, ${round(x1)}${strict ? ')' : ']'} ∪ ${strict ? '(' : '['}${round(x2)}, +∞${strict ? ')' : ')'}`
    steps.push(`Решение: вне корней`)
    return { type: 'inequality', steps, answer }
  } else {
    // Inside roots
    const answer = `x ∈ ${openL}${round(x1)}, ${round(x2)}${closeR}`
    steps.push(`Решение: между корнями`)
    return { type: 'inequality', steps, answer }
  }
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
