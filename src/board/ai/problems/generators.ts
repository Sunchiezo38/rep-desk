import { randomInt, nonZeroRandom, signStr, type Problem } from './utils'

// ── Systems ──
export function generateSystems(d: number): Problem {
  const x = randomInt(-5, 5), y = randomInt(-5, 5)
  const a1 = nonZeroRandom(-4, 4), b1 = nonZeroRandom(-4, 4)
  const a2 = nonZeroRandom(-4, 4), b2 = nonZeroRandom(-4, 4)
  return {
    topic: 'Системы уравнений', difficulty: d,
    problem: `$\\begin{cases} ${a1}x ${signStr(b1)}y = ${a1*x+b1*y} \\\\ ${a2}x ${signStr(b2)}y = ${a2*x+b2*y} \\end{cases}$`,
    steps: ['Метод подстановки или сложения', `$x=${x}, y=${y}$`],
    answer: `$x=${x},\\ y=${y}$`,
  }
}

// ── Inequalities ──
export function generateInequalities(d: number): Problem {
  const a = nonZeroRandom(-5, 5), b = randomInt(-20, 20)
  const bound = -b / a
  const sign = a > 0 ? '>' : '<'
  return {
    topic: 'Неравенства', difficulty: d,
    problem: `Решите: $${a}x ${signStr(b)} ${sign === '>' ? '>' : '<'} 0$`,
    steps: [`$${a}x ${sign === '>' ? '>' : '<'} ${-b}$`, `$x ${a > 0 ? sign : (sign === '>' ? '<' : '>')} ${bound}$`],
    answer: `$x ${a > 0 ? sign : (sign === '>' ? '<' : '>')} ${bound}$`,
  }
}

// ── Trigonometry ──
export function generateTrigonometry(d: number): Problem {
  const angles = [0, 30, 45, 60, 90]
  const sinVals = ['0', '\\frac{1}{2}', '\\frac{\\sqrt{2}}{2}', '\\frac{\\sqrt{3}}{2}', '1']
  const i = randomInt(0, 4)
  return {
    topic: 'Тригонометрия', difficulty: d,
    problem: `Найдите $\\sin ${angles[i]}°$`,
    steps: [`По таблице значений: $\\sin ${angles[i]}° = ${sinVals[i]}$`],
    answer: `$${sinVals[i]}$`,
  }
}

// ── Derivatives ──
export function generateDerivatives(d: number): Problem {
  const n = randomInt(2, 6)
  const a = nonZeroRandom(1, 5)
  return {
    topic: 'Производные', difficulty: d,
    problem: `Найдите $(${a}x^{${n}})'$`,
    steps: [`$(ax^n)' = anx^{n-1}$`, `$= ${a*n}x^{${n-1}}$`],
    answer: `$${a*n}x^{${n-1}}$`,
  }
}

// ── Integrals ──
export function generateIntegrals(d: number): Problem {
  const n = randomInt(2, 5)
  return {
    topic: 'Интегралы', difficulty: d,
    problem: `$\\int x^{${n}} dx$`,
    steps: [`$\\frac{x^{n+1}}{n+1} + C$`, `$= \\frac{x^{${n+1}}}{${n+1}} + C$`],
    answer: `$\\frac{x^{${n+1}}}{${n+1}} + C$`,
  }
}

// ── Geometry ──
export function generateGeometry(d: number): Problem {
  const a = randomInt(3, 15), b = randomInt(3, 15)
  return {
    topic: 'Геометрия', difficulty: d,
    problem: `Найдите площадь прямоугольника со сторонами $${a}$ и $${b}$`,
    steps: [`$S = a \\cdot b = ${a} \\cdot ${b} = ${a*b}$`],
    answer: `$S = ${a*b}$`,
  }
}

// ── Percentages ──
export function generatePercentages(d: number): Problem {
  const whole = randomInt(50, 500)
  const pct = randomInt(5, 95)
  return {
    topic: 'Проценты', difficulty: d,
    problem: `Найдите $${pct}\\%$ от $${whole}$`,
    steps: [`$${whole} \\cdot \\frac{${pct}}{100} = ${whole * pct / 100}$`],
    answer: `$${whole * pct / 100}$`,
  }
}

// ── Fractions ──
export function generateFractions(d: number): Problem {
  const a = randomInt(1, 9), b = nonZeroRandom(2, 9)
  const c = randomInt(1, 9), dd = nonZeroRandom(2, 9)
  const num = a * dd + c * b, den = b * dd
  return {
    topic: 'Дроби', difficulty: d,
    problem: `$\\frac{${a}}{${b}} + \\frac{${c}}{${dd}}$`,
    steps: [`Общий знаменатель: ${b * dd}`, `$\\frac{${a*dd} + ${c*b}}{${den}} = \\frac{${num}}{${den}}$`],
    answer: `$\\frac{${num}}{${den}}$`,
  }
}

// ── Powers ──
export function generatePowers(d: number): Problem {
  const base = randomInt(2, 5), exp = randomInt(2, 5)
  return {
    topic: 'Степени', difficulty: d,
    problem: `Вычислите $${base}^{${exp}}$`,
    steps: [`$${base}^{${exp}} = ${Math.pow(base, exp)}$`],
    answer: `$${Math.pow(base, exp)}$`,
  }
}

// ── Logarithms ──
export function generateLogarithms(d: number): Problem {
  const base = randomInt(2, 5)
  const exp = randomInt(1, 4)
  const val = Math.pow(base, exp)
  return {
    topic: 'Логарифмы', difficulty: d,
    problem: `Найдите $\\log_{${base}} ${val}$`,
    steps: [`$${base}^x = ${val}$`, `$x = ${exp}$`],
    answer: `$${exp}$`,
  }
}

// ── Sequences ──
export function generateSequences(d: number): Problem {
  const a1 = randomInt(1, 10), dd2 = randomInt(1, 5)
  const n = randomInt(5, 20)
  return {
    topic: 'Последовательности', difficulty: d,
    problem: `Найдите ${n}-й член АП: $a_1=${a1}, d=${dd2}$`,
    steps: [`$a_n = a_1 + (n-1)d = ${a1} + ${n-1} \\cdot ${dd2} = ${a1 + (n-1)*dd2}$`],
    answer: `$a_{${n}} = ${a1 + (n-1)*dd2}$`,
  }
}

// ── Probability ──
export function generateProbability(d: number): Problem {
  const total = randomInt(6, 20), favorable = randomInt(1, total)
  return {
    topic: 'Вероятность', difficulty: d,
    problem: `В урне ${total} шаров, ${favorable} красных. Вероятность вытащить красный?`,
    steps: [`$P = \\frac{${favorable}}{${total}}$`],
    answer: `$P = \\frac{${favorable}}{${total}}$`,
  }
}

// ── Combinatorics ──
function factorial(n: number): number {
  let result = 1
  for (let i = 2; i <= n; i++) result *= i
  return result
}

function combinations(n: number, k: number): number {
  return factorial(n) / (factorial(k) * factorial(n - k))
}

function arrangements(n: number, k: number): number {
  return factorial(n) / factorial(n - k)
}

export function generateCombinatorics(d: number): Problem {
  switch (d) {
    case 1: {
      // Permutations P(n) = n!
      const n = randomInt(4, 7)
      const ans = factorial(n)
      return {
        topic: 'Комбинаторика', difficulty: d,
        problem: `Сколькими способами можно расставить ${n} книг на полке?`,
        steps: [`$P(${n}) = ${n}!$`, `$= ${ans}$`],
        answer: `$${ans}$`,
      }
    }
    case 2: {
      // Arrangements A(n,k)
      const n = randomInt(5, 9), k = randomInt(2, Math.min(4, n))
      const ans = arrangements(n, k)
      return {
        topic: 'Комбинаторика', difficulty: d,
        problem: `Сколькими способами можно выбрать и расставить ${k} из ${n} предметов?`,
        steps: [`$A(${n},${k}) = \\frac{${n}!}{(${n}-${k})!} = \\frac{${n}!}{${n - k}!}$`, `$= ${ans}$`],
        answer: `$${ans}$`,
      }
    }
    case 3: {
      // Combinations C(n,k)
      const n = randomInt(5, 10), k = randomInt(2, Math.min(4, n))
      const ans = combinations(n, k)
      return {
        topic: 'Комбинаторика', difficulty: d,
        problem: `Сколькими способами можно выбрать ${k} из ${n} элементов?`,
        steps: [`$C(${n},${k}) = \\frac{${n}!}{${k}!\\cdot${n - k}!}$`, `$= ${ans}$`],
        answer: `$${ans}$`,
      }
    }
    case 4: {
      // Binomial coefficient problem
      const n = randomInt(4, 8), k = randomInt(1, Math.min(3, n))
      const coeff = combinations(n, k)
      return {
        topic: 'Комбинаторика', difficulty: d,
        problem: `Найдите коэффициент при $x^{${k}}$ в разложении $(1+x)^{${n}}$`,
        steps: [`По формуле бинома: $\\binom{${n}}{${k}} = C(${n},${k})$`, `$= ${coeff}$`],
        answer: `$${coeff}$`,
      }
    }
    default: {
      // d=5: Probability with combinatorics
      const total = randomInt(8, 15), choose = randomInt(3, Math.min(5, total))
      const favorable = randomInt(3, Math.min(total - 1, 7))
      const chooseF = Math.min(choose, favorable)
      const cFav = combinations(favorable, chooseF)
      const cRest = combinations(total - favorable, choose - chooseF)
      const cTotal = combinations(total, choose)
      return {
        topic: 'Комбинаторика', difficulty: d,
        problem: `Из ${total} предметов (${favorable} особых) выбирают ${choose}. Вероятность, что ровно ${chooseF} — особые?`,
        steps: [
          `$P = \\frac{C(${favorable},${chooseF}) \\cdot C(${total - favorable},${choose - chooseF})}{C(${total},${choose})}$`,
          `$= \\frac{${cFav} \\cdot ${cRest}}{${cTotal}}$`,
          `$= \\frac{${cFav * cRest}}{${cTotal}}$`,
        ],
        answer: `$\\frac{${cFav * cRest}}{${cTotal}}$`,
      }
    }
  }
}
