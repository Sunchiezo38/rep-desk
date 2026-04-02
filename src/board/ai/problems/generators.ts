import { randomInt, nonZeroRandom, signStr, gcd, type Problem } from './utils'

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

// ── Stereometry ──
export function generateStereometry(d: number): Problem {
  switch (d) {
    case 1: {
      // Volume of cube
      const a = randomInt(2, 12)
      const v = a * a * a
      return {
        topic: 'Стереометрия', difficulty: d,
        problem: `Найдите объём куба с ребром $a = ${a}$`,
        steps: [`$V = a^3 = ${a}^3$`, `$= ${v}$`],
        answer: `$V = ${v}$`,
      }
    }
    case 2: {
      // Volume of rectangular parallelepiped
      const a = randomInt(2, 10), b = randomInt(2, 10), c = randomInt(2, 10)
      const v = a * b * c
      return {
        topic: 'Стереометрия', difficulty: d,
        problem: `Найдите объём прямоугольного параллелепипеда с рёбрами $a=${a}$, $b=${b}$, $c=${c}$`,
        steps: [`$V = a \\cdot b \\cdot c = ${a} \\cdot ${b} \\cdot ${c}$`, `$= ${v}$`],
        answer: `$V = ${v}$`,
      }
    }
    case 3: {
      // Volume of cylinder
      const r = randomInt(2, 8), h = randomInt(3, 12)
      const v = r * r * h // coefficient is π
      return {
        topic: 'Стереометрия', difficulty: d,
        problem: `Найдите объём цилиндра с радиусом $r = ${r}$ и высотой $h = ${h}$`,
        steps: [`$V = \\pi r^2 h = \\pi \\cdot ${r}^2 \\cdot ${h}$`, `$= \\pi \\cdot ${r * r} \\cdot ${h}$`, `$= ${v}\\pi$`],
        answer: `$V = ${v}\\pi$`,
      }
    }
    case 4: {
      // Volume of cone
      const r = randomInt(2, 8), h = randomInt(3, 12)
      const num = r * r * h
      const whole = Math.floor(num / 3)
      const rem = num % 3
      const ansStr = rem === 0 ? `${whole}\\pi` : `\\frac{${num}}{3}\\pi`
      return {
        topic: 'Стереометрия', difficulty: d,
        problem: `Найдите объём конуса с радиусом $r = ${r}$ и высотой $h = ${h}$`,
        steps: [
          `$V = \\frac{1}{3}\\pi r^2 h = \\frac{1}{3} \\cdot \\pi \\cdot ${r}^2 \\cdot ${h}$`,
          `$= \\frac{${num}}{3}\\pi$`,
        ],
        answer: `$V = ${ansStr}$`,
      }
    }
    default: {
      // d=5: Surface area and volume of sphere
      const r = randomInt(2, 9)
      const sCoeff = 4 * r * r  // S = 4πr²
      const vNum = 4 * r * r * r // V = (4/3)πr³
      const vWhole = Math.floor(vNum / 3)
      const vRem = vNum % 3
      const vStr = vRem === 0 ? `${vWhole}\\pi` : `\\frac{${vNum}}{3}\\pi`
      return {
        topic: 'Стереометрия', difficulty: d,
        problem: `Найдите площадь поверхности и объём сферы с радиусом $r = ${r}$`,
        steps: [
          `$S = 4\\pi r^2 = 4\\pi \\cdot ${r}^2 = ${sCoeff}\\pi$`,
          `$V = \\frac{4}{3}\\pi r^3 = \\frac{4}{3}\\pi \\cdot ${r}^3 = \\frac{${vNum}}{3}\\pi$`,
        ],
        answer: `$S = ${sCoeff}\\pi,\\ V = ${vStr}$`,
      }
    }
  }
}

// ── Coordinate Geometry ──
export function generateCoordGeometry(d: number): Problem {
  switch (d) {
    case 1: {
      // Distance between two points
      const x1 = randomInt(-8, 8), y1 = randomInt(-8, 8)
      const x2 = randomInt(-8, 8), y2 = randomInt(-8, 8)
      const dx = x2 - x1, dy = y2 - y1
      const dist2 = dx * dx + dy * dy
      const sqrtDist = Math.sqrt(dist2)
      const isInt = sqrtDist === Math.floor(sqrtDist)
      const ansStr = isInt ? `${sqrtDist}` : `\\sqrt{${dist2}}`
      return {
        topic: 'Координатная геометрия', difficulty: d,
        problem: `Найдите расстояние между точками $A(${x1};${y1})$ и $B(${x2};${y2})$`,
        steps: [
          `$d = \\sqrt{(x_2-x_1)^2+(y_2-y_1)^2}$`,
          `$= \\sqrt{(${x2}-${x1 < 0 ? '(' + x1 + ')' : x1})^2+(${y2}-${y1 < 0 ? '(' + y1 + ')' : y1})^2}$`,
          `$= \\sqrt{${dx * dx}+${dy * dy}} = \\sqrt{${dist2}}$`,
        ],
        answer: `$d = ${ansStr}$`,
      }
    }
    case 2: {
      // Midpoint of segment
      const x1 = randomInt(-10, 10), y1 = randomInt(-10, 10)
      const x2 = randomInt(-10, 10), y2 = randomInt(-10, 10)
      const mx2 = x1 + x2, my2 = y1 + y2 // doubled midpoint coords
      const mxStr = mx2 % 2 === 0 ? `${mx2 / 2}` : `\\frac{${mx2}}{2}`
      const myStr = my2 % 2 === 0 ? `${my2 / 2}` : `\\frac{${my2}}{2}`
      return {
        topic: 'Координатная геометрия', difficulty: d,
        problem: `Найдите середину отрезка $A(${x1};${y1})$ и $B(${x2};${y2})$`,
        steps: [
          `$M = \\left(\\frac{x_1+x_2}{2};\\frac{y_1+y_2}{2}\\right)$`,
          `$= \\left(\\frac{${x1}+${x2}}{2};\\frac{${y1}+${y2}}{2}\\right)$`,
        ],
        answer: `$M\\left(${mxStr};${myStr}\\right)$`,
      }
    }
    case 3: {
      // Equation of line through two points (y = kx + b form)
      const x1 = randomInt(-5, 5), x2 = randomInt(-5, 5)
      const y1 = randomInt(-5, 5), y2 = randomInt(-5, 5)
      if (x1 === x2) {
        return {
          topic: 'Координатная геометрия', difficulty: d,
          problem: `Напишите уравнение прямой через $A(${x1};${y1})$ и $B(${x1};${y2})$`,
          steps: [`$x_1 = x_2 = ${x1}$, прямая вертикальна`],
          answer: `$x = ${x1}$`,
        }
      }
      const dy = y2 - y1, dx2 = x2 - x1
      const g = gcd(Math.abs(dy), Math.abs(dx2))
      const kNum = dy / g, kDen = dx2 / g
      const kStr = kDen === 1 ? `${kNum}` : (kDen === -1 ? `${-kNum}` : `\\frac{${kDen < 0 ? -kNum : kNum}}{${Math.abs(kDen)}}`)
      // b = y1 - k * x1 = (y1 * dx2 - dy * x1) / dx2
      const bNum0 = y1 * dx2 - dy * x1
      const bG = gcd(Math.abs(bNum0), Math.abs(dx2))
      const bNum = bNum0 / bG, bDen = dx2 / bG
      const bStr = bDen === 1 ? `${bNum}` : (bDen === -1 ? `${-bNum}` : `\\frac{${bDen < 0 ? -bNum : bNum}}{${Math.abs(bDen)}}`)
      return {
        topic: 'Координатная геометрия', difficulty: d,
        problem: `Напишите уравнение прямой через $A(${x1};${y1})$ и $B(${x2};${y2})$`,
        steps: [
          `$k = \\frac{y_2-y_1}{x_2-x_1} = \\frac{${dy}}{${dx2}} = ${kStr}$`,
          `$b = y_1 - k \\cdot x_1 = ${bStr}$`,
        ],
        answer: `$y = ${kStr}x ${bNum0 >= 0 ? '+' : '-'} ${bDen === 1 ? Math.abs(bNum) : '\\frac{' + Math.abs(bDen < 0 ? -bNum : bNum) + '}{' + Math.abs(bDen) + '}'}$`,
      }
    }
    case 4: {
      // Check if 3 points are collinear
      const x1 = randomInt(-5, 5), y1 = randomInt(-5, 5)
      const dx1 = nonZeroRandom(-4, 4), dy1 = nonZeroRandom(-4, 4)
      const collinear = randomInt(0, 1) === 1
      const t = randomInt(2, 4)
      const x2 = x1 + dx1, y2 = y1 + dy1
      const x3 = collinear ? x1 + t * dx1 : x1 + t * dx1 + nonZeroRandom(-2, 2)
      const y3 = collinear ? y1 + t * dy1 : y1 + t * dy1 + nonZeroRandom(-2, 2)
      const det = (x2 - x1) * (y3 - y1) - (x3 - x1) * (y2 - y1)
      const result = det === 0 ? 'Да, коллинеарны' : 'Нет, не коллинеарны'
      return {
        topic: 'Координатная геометрия', difficulty: d,
        problem: `Коллинеарны ли точки $A(${x1};${y1})$, $B(${x2};${y2})$, $C(${x3};${y3})$?`,
        steps: [
          `Определитель: $(x_2-x_1)(y_3-y_1)-(x_3-x_1)(y_2-y_1)$`,
          `$= (${x2 - x1})(${y3 - y1})-(${x3 - x1})(${y2 - y1})$`,
          `$= ${(x2 - x1) * (y3 - y1)} - ${(x3 - x1) * (y2 - y1)} = ${det}$`,
          det === 0 ? 'Определитель = 0, точки коллинеарны' : 'Определитель ≠ 0, точки не коллинеарны',
        ],
        answer: `$${result}$`,
      }
    }
    default: {
      // d=5: Area of triangle by coordinates
      const x1 = randomInt(-6, 6), y1 = randomInt(-6, 6)
      const x2 = randomInt(-6, 6), y2 = randomInt(-6, 6)
      const x3 = randomInt(-6, 6), y3 = randomInt(-6, 6)
      const det = (x2 - x1) * (y3 - y1) - (x3 - x1) * (y2 - y1)
      const absDet = Math.abs(det)
      const areaStr = absDet % 2 === 0 ? `${absDet / 2}` : `\\frac{${absDet}}{2}`
      return {
        topic: 'Координатная геометрия', difficulty: d,
        problem: `Найдите площадь треугольника с вершинами $A(${x1};${y1})$, $B(${x2};${y2})$, $C(${x3};${y3})$`,
        steps: [
          `$S = \\frac{1}{2}|{(x_2-x_1)(y_3-y_1)-(x_3-x_1)(y_2-y_1)}|$`,
          `$= \\frac{1}{2}|{(${x2 - x1})(${y3 - y1})-(${x3 - x1})(${y2 - y1})}|$`,
          `$= \\frac{1}{2}|${det}| = \\frac{${absDet}}{2}$`,
        ],
        answer: `$S = ${areaStr}$`,
      }
    }
  }
}

// ── Absolute Value ──
export function generateAbsoluteValue(d: number): Problem {
  switch (d) {
    case 1: {
      // |x| = a
      const a = randomInt(1, 20)
      return {
        topic: 'Модуль числа', difficulty: d,
        problem: `Решите: $|x| = ${a}$`,
        steps: [`$x = ${a}$ или $x = -${a}$`],
        answer: `$x = \\pm${a}$`,
      }
    }
    case 2: {
      // |x + b| = c
      const b = nonZeroRandom(-10, 10), c = randomInt(1, 15)
      const sol1 = c - b, sol2 = -c - b
      return {
        topic: 'Модуль числа', difficulty: d,
        problem: `Решите: $|x ${signStr(b)}| = ${c}$`,
        steps: [
          `$x ${signStr(b)} = ${c}$ или $x ${signStr(b)} = -${c}$`,
          `$x = ${sol1}$ или $x = ${sol2}$`,
        ],
        answer: `$x = ${sol1}$ или $x = ${sol2}$`,
      }
    }
    case 3: {
      // |ax + b| = c
      const a = nonZeroRandom(2, 5), b = nonZeroRandom(-10, 10), c = randomInt(1, 20)
      // ax + b = c => x = (c - b)/a ;  ax + b = -c => x = (-c - b)/a
      const num1 = c - b, num2 = -c - b
      const g1 = gcd(Math.abs(num1), a), g2 = gcd(Math.abs(num2), Math.abs(a))
      const x1Str = num1 % a === 0 ? `${num1 / a}` : `\\frac{${num1 / g1}}{${a / g1}}`
      const x2Str = num2 % a === 0 ? `${num2 / a}` : `\\frac{${num2 / g2}}{${a / g2}}`
      return {
        topic: 'Модуль числа', difficulty: d,
        problem: `Решите: $|${a}x ${signStr(b)}| = ${c}$`,
        steps: [
          `$${a}x ${signStr(b)} = ${c}$ => $x = ${x1Str}$`,
          `$${a}x ${signStr(b)} = -${c}$ => $x = ${x2Str}$`,
        ],
        answer: `$x = ${x1Str}$ или $x = ${x2Str}$`,
      }
    }
    case 4: {
      // |x + a| + |x + b| = c where c = |a - b| + 2k for solvability
      const a = randomInt(1, 5), b = randomInt(-5, -1)
      const dist = a - b // always positive since a > 0 > b
      const c = dist + randomInt(0, 4) * 2 // ensure c >= |a - b|
      return {
        topic: 'Модуль числа', difficulty: d,
        problem: `Решите: $|x ${signStr(a)}| + |x ${signStr(b)}| = ${c}$`,
        steps: [
          `Критические точки: $x = ${-a}$ и $x = ${-b}$`,
          `Расстояние между ними: $|${-a} - (${-b})| = ${dist}$`,
          c === dist
            ? `$c = ${c}$ = расстояние, решение — отрезок $[${-a};${-b}]$`
            : `$c = ${c} > ${dist}$, раскрываем модули на 3 промежутках`,
        ],
        answer: c === dist
          ? `$x \\in [${-a};\\,${-b}]$`
          : `$x = ${(-a + -b - c) / 2}$ или $x = ${(-a + -b + c) / 2}$`,
      }
    }
    default: {
      // d=5: |ax + b| < c (interval solution)
      const a = nonZeroRandom(1, 5), b = nonZeroRandom(-10, 10), c = randomInt(1, 15)
      // -c < ax + b < c => (-c-b)/a < x < (c-b)/a  (a > 0)
      const left = (-c - b), right = (c - b)
      const absA = Math.abs(a)
      const gl = gcd(Math.abs(left), absA), gr = gcd(Math.abs(right), absA)
      const lStr = left % a === 0 ? `${left / a}` : `\\frac{${(a > 0 ? left : -left) / gl}}{${absA / gl}}`
      const rStr = right % a === 0 ? `${right / a}` : `\\frac{${(a > 0 ? right : -right) / gr}}{${absA / gr}}`
      const lo = a > 0 ? lStr : rStr
      const hi = a > 0 ? rStr : lStr
      return {
        topic: 'Модуль числа', difficulty: d,
        problem: `Решите: $|${a}x ${signStr(b)}| < ${c}$`,
        steps: [
          `$-${c} < ${a}x ${signStr(b)} < ${c}$`,
          `$${-c - b} < ${a}x < ${c - b}$`,
          `$${lo} < x < ${hi}$`,
        ],
        answer: `$x \\in \\left(${lo};\\,${hi}\\right)$`,
      }
    }
  }
}

// ── Exponential Equations ──
export function generateExponential(d: number): Problem {
  switch (d) {
    case 1: {
      // 2^x = 2^k
      const k = randomInt(2, 7)
      const val = Math.pow(2, k)
      return {
        topic: 'Показательные уравнения', difficulty: d,
        problem: `Решите: $2^x = ${val}$`,
        steps: [`$2^x = 2^{${k}}$`, `$x = ${k}$`],
        answer: `$x = ${k}$`,
      }
    }
    case 2: {
      // 3^x = 3^k
      const k = randomInt(1, 5)
      const val = Math.pow(3, k)
      return {
        topic: 'Показательные уравнения', difficulty: d,
        problem: `Решите: $3^x = ${val}$`,
        steps: [`$3^x = 3^{${k}}$`, `$x = ${k}$`],
        answer: `$x = ${k}$`,
      }
    }
    case 3: {
      // 2^(x+a) = 2^k
      const a = nonZeroRandom(-3, 3)
      const k = randomInt(3, 8)
      const val = Math.pow(2, k)
      const x = k - a
      return {
        topic: 'Показательные уравнения', difficulty: d,
        problem: `Решите: $2^{x ${signStr(a)}} = ${val}$`,
        steps: [`$2^{x ${signStr(a)}} = 2^{${k}}$`, `$x ${signStr(a)} = ${k}$`, `$x = ${x}$`],
        answer: `$x = ${x}$`,
      }
    }
    case 4: {
      // 4^x = 2^(x+k)  =>  2^(2x) = 2^(x+k)  =>  2x = x+k  =>  x = k
      const k = randomInt(1, 6)
      return {
        topic: 'Показательные уравнения', difficulty: d,
        problem: `Решите: $4^x = 2^{x+${k}}$`,
        steps: [
          `$(2^2)^x = 2^{x+${k}}$`,
          `$2^{2x} = 2^{x+${k}}$`,
          `$2x = x + ${k}$`,
          `$x = ${k}$`,
        ],
        answer: `$x = ${k}$`,
      }
    }
    default: {
      // d=5: 3^(2x) - a*3^x + b = 0  (substitution t = 3^x)
      // Build from roots: t = p, t = q => t² - (p+q)t + pq = 0
      // For nice answers, use powers of 3
      const e1 = randomInt(0, 3), e2 = randomInt(0, 3)
      const t1 = Math.pow(3, e1), t2 = Math.pow(3, e2)
      const sum = t1 + t2, prod = t1 * t2
      return {
        topic: 'Показательные уравнения', difficulty: d,
        problem: `Решите: $3^{2x} - ${sum} \\cdot 3^x + ${prod} = 0$`,
        steps: [
          `Замена: $t = 3^x$, $t > 0$`,
          `$t^2 - ${sum}t + ${prod} = 0$`,
          `$t = ${t1}$ или $t = ${t2}$`,
          `$3^x = ${t1}$ => $x = ${e1}$`,
          t1 !== t2 ? `$3^x = ${t2}$ => $x = ${e2}$` : '(корни совпали)',
        ],
        answer: t1 !== t2 ? `$x = ${e1}$ или $x = ${e2}$` : `$x = ${e1}$`,
      }
    }
  }
}

// ── Exponential Inequalities ──
export function generateExponentialInequalities(d: number): Problem {
  switch (d) {
    case 1: {
      // 2^x > 2^k => x > k
      const k = randomInt(1, 6)
      const val = Math.pow(2, k)
      return {
        topic: 'Показательные неравенства', difficulty: d,
        problem: `Решите: $2^x > ${val}$`,
        steps: [`$2^x > 2^{${k}}$`, `Основание $2 > 1$ — функция возрастает`, `$x > ${k}$`],
        answer: `$x > ${k}$`,
      }
    }
    case 2: {
      // 3^x < 3^k
      const k = randomInt(1, 4)
      const val = Math.pow(3, k)
      return {
        topic: 'Показательные неравенства', difficulty: d,
        problem: `Решите: $3^x < ${val}$`,
        steps: [`$3^x < 3^{${k}}$`, `Основание $3 > 1$ — функция возрастает`, `$x < ${k}$`],
        answer: `$x < ${k}$`,
      }
    }
    case 3: {
      // (1/2)^x > 2^k  =>  2^(-x) > 2^k  =>  -x > k  =>  x < -k
      const k = randomInt(1, 5)
      const val = Math.pow(2, k)
      return {
        topic: 'Показательные неравенства', difficulty: d,
        problem: `Решите: $\\left(\\frac{1}{2}\\right)^x > ${val}$`,
        steps: [
          `$2^{-x} > 2^{${k}}$`,
          `Основание $2 > 1$: $-x > ${k}$`,
          `$x < ${-k}$`,
        ],
        answer: `$x < ${-k}$`,
      }
    }
    case 4: {
      // 2^x - c > 0  =>  2^x > c  =>  x > log2(c)
      // Use c = 2^k for nice answer
      const k = randomInt(1, 6)
      const c = Math.pow(2, k)
      return {
        topic: 'Показательные неравенства', difficulty: d,
        problem: `Решите: $2^x - ${c} > 0$`,
        steps: [`$2^x > ${c}$`, `$2^x > 2^{${k}}$`, `$x > ${k}$`],
        answer: `$x > ${k}$`,
      }
    }
    default: {
      // d=5: 4^x - a*2^x + b < 0 => (2^x - p)(2^x - q) < 0 => p < 2^x < q
      const e1 = randomInt(1, 3), e2 = e1 + randomInt(1, 3) // e1 < e2
      const p = Math.pow(2, e1), q = Math.pow(2, e2)
      const sum = p + q, prod = p * q
      return {
        topic: 'Показательные неравенства', difficulty: d,
        problem: `Решите: $4^x - ${sum} \\cdot 2^x + ${prod} < 0$`,
        steps: [
          `Замена $t = 2^x > 0$: $t^2 - ${sum}t + ${prod} < 0$`,
          `$(t - ${p})(t - ${q}) < 0$`,
          `$${p} < t < ${q}$`,
          `$2^{${e1}} < 2^x < 2^{${e2}}$`,
          `$${e1} < x < ${e2}$`,
        ],
        answer: `$x \\in (${e1};\\,${e2})$`,
      }
    }
  }
}

// ── Irrational Equations ──
export function generateIrrational(d: number): Problem {
  switch (d) {
    case 1: {
      // √x = a
      const a = randomInt(1, 12)
      const x = a * a
      return {
        topic: 'Иррациональные уравнения', difficulty: d,
        problem: `Решите: $\\sqrt{x} = ${a}$`,
        steps: [`$x = ${a}^2 = ${x}$`, `Проверка: $\\sqrt{${x}} = ${a}$ ✓`],
        answer: `$x = ${x}$`,
      }
    }
    case 2: {
      // √(x + b) = c  =>  x + b = c²  =>  x = c² - b
      const c = randomInt(1, 8), b = randomInt(-10, 10)
      const x = c * c - b
      return {
        topic: 'Иррациональные уравнения', difficulty: d,
        problem: `Решите: $\\sqrt{x ${signStr(b)}} = ${c}$`,
        steps: [
          `$x ${signStr(b)} = ${c}^2 = ${c * c}$`,
          `$x = ${x}$`,
          `Проверка: $\\sqrt{${x} ${signStr(b)}} = \\sqrt{${c * c}} = ${c}$ ✓`,
        ],
        answer: `$x = ${x}$`,
      }
    }
    case 3: {
      // √(ax + b) = c, check domain
      const a = nonZeroRandom(2, 5), c = randomInt(1, 6)
      const c2 = c * c
      // ax + b = c² => x = (c² - b) / a  ;  pick b so that (c² - b) divisible by a
      const b = c2 - a * randomInt(-3, 8) // ensures integer answer
      const x = (c2 - b) / a
      // Domain: ax + b >= 0
      return {
        topic: 'Иррациональные уравнения', difficulty: d,
        problem: `Решите: $\\sqrt{${a}x ${signStr(b)}} = ${c}$`,
        steps: [
          `ОДЗ: $${a}x ${signStr(b)} \\geq 0$`,
          `$${a}x ${signStr(b)} = ${c2}$`,
          `$${a}x = ${c2 - b}$`,
          `$x = ${x}$`,
          `Проверка ОДЗ: $${a} \\cdot ${x} ${signStr(b)} = ${a * x + b} \\geq 0$ ✓`,
        ],
        answer: `$x = ${x}$`,
      }
    }
    case 4: {
      // √(x + a) = x - b  (quadratic after squaring)
      // Construct from known solution: pick x₀, then a and b
      const x0 = randomInt(3, 8)
      const b = randomInt(1, x0 - 1) // b < x0 so RHS > 0
      const rhs = x0 - b
      const a = rhs * rhs - x0 // x + a = (x - b)²  at x = x0
      // After squaring: x + a = x² - 2bx + b²  =>  x² - (2b+1)x + (b² - a) = 0
      const coefB = 2 * b + 1
      const coefC = b * b - a
      // Second root
      const x1 = coefB - x0 // by Vieta: x0 + x1 = coefB
      // Check extraneous: x1 - b >= 0 and x1 + a >= 0
      const valid1 = x1 - b >= 0 && x1 + a >= 0 && Math.sqrt(x1 + a) === x1 - b
      return {
        topic: 'Иррациональные уравнения', difficulty: d,
        problem: `Решите: $\\sqrt{x ${signStr(a)}} = x ${signStr(-b)}$`,
        steps: [
          `Условие: $x ${signStr(-b)} \\geq 0$, т.е. $x \\geq ${b}$`,
          `Возводим в квадрат: $x ${signStr(a)} = x^2 ${signStr(-2 * b)}x + ${b * b}$`,
          `$x^2 - ${coefB}x + ${coefC} = 0$`,
          `Корни: $x = ${x0}$${valid1 ? ` и $x = ${x1}$` : ` (второй корень $x = ${x1}$ — посторонний)`}`,
        ],
        answer: valid1 ? `$x = ${x0}$ или $x = ${x1}$` : `$x = ${x0}$`,
      }
    }
    default: {
      // d=5: √(x + a) + √(x + b) = c
      // Pick x so both radicands are perfect squares
      const s1 = randomInt(1, 6), s2 = randomInt(1, 6)
      const c = s1 + s2
      const x = randomInt(0, 10)
      const a = s1 * s1 - x, b = s2 * s2 - x
      return {
        topic: 'Иррациональные уравнения', difficulty: d,
        problem: `Решите: $\\sqrt{x ${signStr(a)}} + \\sqrt{x ${signStr(b)}} = ${c}$`,
        steps: [
          `ОДЗ: $x ${signStr(a)} \\geq 0$ и $x ${signStr(b)} \\geq 0$`,
          `Изолируем один корень и возводим в квадрат`,
          `$\\sqrt{x ${signStr(a)}} = ${c} - \\sqrt{x ${signStr(b)}}$`,
          `$x ${signStr(a)} = ${c * c} - ${2 * c}\\sqrt{x ${signStr(b)}} + x ${signStr(b)}$`,
          `Проверка: при $x = ${x}$: $\\sqrt{${x + a}} + \\sqrt{${x + b}} = ${s1} + ${s2} = ${c}$ ✓`,
        ],
        answer: `$x = ${x}$`,
      }
    }
  }
}

// ── Word Problems (Текстовые задачи) ──
export function generateWordProblems(d: number): Problem {
  switch (d) {
    case 1: {
      // "Число увеличили на p% и получили result. Найдите число."
      const original = randomInt(50, 200)
      const pct = randomInt(10, 50)
      const result = original * (100 + pct) / 100
      return {
        topic: 'Текстовые задачи', difficulty: d,
        problem: `Число увеличили на $${pct}\\%$ и получили $${result}$. Найдите исходное число.`,
        steps: [
          `Пусть число $= x$`,
          `$x \\cdot \\frac{${100 + pct}}{100} = ${result}$`,
          `$x = ${result} \\cdot \\frac{100}{${100 + pct}} = ${original}$`,
        ],
        answer: `$${original}$`,
      }
    }
    case 2: {
      // "Товар подорожал на p%, затем подешевел на q%. Какой итог?"
      const price = 1000
      const p = randomInt(10, 40), q = randomInt(10, 40)
      const after1 = price * (100 + p) / 100
      const after2 = after1 * (100 - q) / 100
      const change = after2 - price
      const changePct = ((after2 - price) / price * 100)
      return {
        topic: 'Текстовые задачи', difficulty: d,
        problem: `Товар стоил $${price}$ руб. Сначала подорожал на $${p}\\%$, затем подешевел на $${q}\\%$. Какова итоговая цена?`,
        steps: [
          `После подорожания: $${price} \\cdot ${(100 + p) / 100} = ${after1}$`,
          `После удешевления: $${after1} \\cdot ${(100 - q) / 100} = ${after2}$`,
          `Итого изменение: $${change}$ руб. ($${changePct.toFixed(1)}\\%$)`,
        ],
        answer: `$${after2}$ руб.`,
      }
    }
    case 3: {
      // Два поезда навстречу
      const v1 = randomInt(40, 80), v2 = randomInt(40, 80)
      const dist = (v1 + v2) * randomInt(2, 5)
      const time = dist / (v1 + v2)
      return {
        topic: 'Текстовые задачи', difficulty: d,
        problem: `Два поезда выехали навстречу друг другу. Скорость первого $${v1}$ км/ч, второго $${v2}$ км/ч. Расстояние $${dist}$ км. Через сколько часов они встретятся?`,
        steps: [
          `Скорость сближения: $${v1} + ${v2} = ${v1 + v2}$ км/ч`,
          `$t = \\frac{${dist}}{${v1 + v2}} = ${time}$ ч`,
        ],
        answer: `$t = ${time}$ ч`,
      }
    }
    case 4: {
      // Бассейн / работа: одна труба за a ч, другая за b ч
      const a = randomInt(3, 8), b = randomInt(3, 8)
      // Together: 1/a + 1/b = (a+b)/(ab)  =>  time = ab/(a+b)
      const num = a * b, den = a + b
      const g = gcd(num, den)
      return {
        topic: 'Текстовые задачи', difficulty: d,
        problem: `Первая труба наполняет бассейн за $${a}$ ч, вторая — за $${b}$ ч. За сколько часов наполнят бассейн обе трубы вместе?`,
        steps: [
          `Скорость первой: $\\frac{1}{${a}}$, второй: $\\frac{1}{${b}}$`,
          `Вместе: $\\frac{1}{${a}} + \\frac{1}{${b}} = \\frac{${a + b}}{${a * b}}$`,
          `Время: $\\frac{${num}}{${den}}$ ч${g > 1 ? ` $= \\frac{${num / g}}{${den / g}}$ ч` : ''}`,
        ],
        answer: `$\\frac{${num / g}}{${den / g}}$ ч`,
      }
    }
    default: {
      // d=5: Смеси — сколько литров p% и q% раствора смешать чтобы получить V литров r%
      const p = randomInt(10, 30), q = randomInt(40, 70)
      const vTotal = randomInt(10, 30)
      const r = randomInt(p + 1, q - 1) // target concentration between p and q
      // x литров p%, (V-x) литров q%:  px + q(V-x) = rV  =>  x(p-q) = rV - qV  =>  x = V(q-r)/(q-p)
      const xNum = vTotal * (q - r), xDen = q - p
      const g = gcd(Math.abs(xNum), Math.abs(xDen))
      const xSimp = xNum / g, xDenSimp = xDen / g
      const xStr = xDenSimp === 1 ? `${xSimp}` : `\\frac{${xSimp}}{${xDenSimp}}`
      const yNum = vTotal * (r - p), yDen = q - p
      const g2 = gcd(Math.abs(yNum), Math.abs(yDen))
      const ySimp = yNum / g2, yDenSimp = yDen / g2
      const yStr = yDenSimp === 1 ? `${ySimp}` : `\\frac{${ySimp}}{${yDenSimp}}`
      return {
        topic: 'Текстовые задачи', difficulty: d,
        problem: `Сколько литров $${p}\\%$-го и $${q}\\%$-го раствора нужно смешать, чтобы получить $${vTotal}$ л $${r}\\%$-го раствора?`,
        steps: [
          `Пусть $x$ л — объём $${p}\\%$ раствора, тогда $(${vTotal}-x)$ л — объём $${q}\\%$`,
          `$${p}x + ${q}(${vTotal}-x) = ${r} \\cdot ${vTotal}$`,
          `$${p}x + ${q * vTotal} - ${q}x = ${r * vTotal}$`,
          `$${p - q}x = ${r * vTotal - q * vTotal}$`,
          `$x = ${xStr}$`,
        ],
        answer: `$${p}\\%$: $${xStr}$ л; $${q}\\%$: $${yStr}$ л`,
      }
    }
  }
}

// ── Mixture Problems (Смеси) ──
export function generateMixtures(d: number): Problem {
  switch (d) {
    case 1: {
      // Смешали V1 л p1% и V2 л p2% → какова концентрация?
      const v1 = randomInt(2, 10), v2 = randomInt(2, 10)
      const p1 = randomInt(5, 30), p2 = randomInt(30, 60)
      const totalSolute = v1 * p1 + v2 * p2
      const totalVol = v1 + v2
      const concNum = totalSolute, concDen = totalVol
      const conc = totalSolute / totalVol // in percent, possibly fractional
      return {
        topic: 'Задачи на смеси', difficulty: d,
        problem: `Смешали $${v1}$ л $${p1}\\%$-го и $${v2}$ л $${p2}\\%$-го раствора. Найдите концентрацию смеси.`,
        steps: [
          `Масса вещества: $${v1} \\cdot ${p1/100} + ${v2} \\cdot ${p2/100} = \\frac{${v1 * p1}}{100} + \\frac{${v2 * p2}}{100} = \\frac{${totalSolute}}{100}$`,
          `Объём смеси: $${totalVol}$ л`,
          `Концентрация: $\\frac{${totalSolute}}{100 \\cdot ${totalVol}} \\cdot 100\\% = \\frac{${totalSolute}}{${totalVol}}\\%$`,
        ],
        answer: `$\\frac{${concNum}}{${concDen}}\\% \\approx ${conc.toFixed(1)}\\%$`,
      }
    }
    case 2: {
      // Сколько воды добавить к V л p%-го чтобы получить q%
      const v = randomInt(3, 10), p = randomInt(20, 60), q = randomInt(5, p - 5)
      // Solute = V * p / 100  stays the same
      // (V + w) * q/100 = V * p / 100  =>  w = V(p - q)/q
      const wNum = v * (p - q), wDen = q
      const g = gcd(Math.abs(wNum), wDen)
      const wStr = wNum % wDen === 0 ? `${wNum / wDen}` : `\\frac{${wNum / g}}{${wDen / g}}`
      return {
        topic: 'Задачи на смеси', difficulty: d,
        problem: `К $${v}$ л $${p}\\%$-го раствора добавили воду и получили $${q}\\%$-й раствор. Сколько воды добавили?`,
        steps: [
          `Масса вещества: $\\frac{${v} \\cdot ${p}}{100} = \\frac{${v * p}}{100}$`,
          `$(${v} + w) \\cdot \\frac{${q}}{100} = \\frac{${v * p}}{100}$`,
          `$${v} + w = \\frac{${v * p}}{${q}}$`,
          `$w = \\frac{${v * p}}{${q}} - ${v} = \\frac{${v * p} - ${v * q}}{${q}} = ${wStr}$`,
        ],
        answer: `$w = ${wStr}$ л`,
      }
    }
    case 3: {
      // Два раствора, найти объём каждого для целевой концентрации, V = заданное
      const p1 = randomInt(10, 25), p2 = randomInt(35, 60)
      const target = randomInt(p1 + 2, p2 - 2)
      const vTotal = randomInt(8, 20)
      const x1Num = vTotal * (p2 - target), x1Den = p2 - p1
      const g = gcd(Math.abs(x1Num), x1Den)
      const x1Str = x1Num % x1Den === 0 ? `${x1Num / x1Den}` : `\\frac{${x1Num / g}}{${x1Den / g}}`
      const x2Num = vTotal * (target - p1), x2Den = p2 - p1
      const g2 = gcd(Math.abs(x2Num), x2Den)
      const x2Str = x2Num % x2Den === 0 ? `${x2Num / x2Den}` : `\\frac{${x2Num / g2}}{${x2Den / g2}}`
      return {
        topic: 'Задачи на смеси', difficulty: d,
        problem: `Смешать $${p1}\\%$-й и $${p2}\\%$-й растворы, чтобы получить $${vTotal}$ л $${target}\\%$-го. Сколько литров каждого?`,
        steps: [
          `Пусть $x$ л — $${p1}\\%$ раствор, $(${vTotal}-x)$ л — $${p2}\\%$`,
          `$${p1}x + ${p2}(${vTotal}-x) = ${target} \\cdot ${vTotal}$`,
          `$${p1 - p2}x = ${target * vTotal - p2 * vTotal}$`,
          `$x = ${x1Str}$`,
        ],
        answer: `$${p1}\\%$: $${x1Str}$ л; $${p2}\\%$: $${x2Str}$ л`,
      }
    }
    case 4: {
      // Сплавы: m1 кг содержит p1% золота, m2 кг содержит p2% золота
      const m1 = randomInt(2, 10), m2 = randomInt(2, 10)
      const p1 = randomInt(20, 50), p2 = randomInt(50, 90)
      const goldTotal = m1 * p1 + m2 * p2 // *100 to avoid fractions
      const massTotal = m1 + m2
      const conc = goldTotal / massTotal // percent
      return {
        topic: 'Задачи на смеси', difficulty: d,
        problem: `Сплав: $${m1}$ кг ($${p1}\\%$ золота) и $${m2}$ кг ($${p2}\\%$ золота). Найдите процент золота в смеси.`,
        steps: [
          `Золото в 1-м: $${m1} \\cdot ${p1/100} = ${m1 * p1 / 100}$ кг`,
          `Золото во 2-м: $${m2} \\cdot ${p2/100} = ${m2 * p2 / 100}$ кг`,
          `Всего золота: $${(m1 * p1 + m2 * p2) / 100}$ кг из $${massTotal}$ кг`,
          `Концентрация: $\\frac{${(m1 * p1 + m2 * p2) / 100}}{${massTotal}} \\cdot 100\\%$`,
        ],
        answer: `$${conc.toFixed(1)}\\%$`,
      }
    }
    default: {
      // d=5: Три раствора
      const p1 = 10, p2 = 30, p3 = 50
      const v1 = randomInt(2, 8), v2 = randomInt(2, 8), v3 = randomInt(2, 8)
      const soluteTotal = v1 * p1 + v2 * p2 + v3 * p3
      const volTotal = v1 + v2 + v3
      const conc = soluteTotal / volTotal
      return {
        topic: 'Задачи на смеси', difficulty: d,
        problem: `Смешали $${v1}$ л $${p1}\\%$, $${v2}$ л $${p2}\\%$ и $${v3}$ л $${p3}\\%$ раствора. Найдите концентрацию.`,
        steps: [
          `Масса вещества: $${v1} \\cdot ${p1/100} + ${v2} \\cdot ${p2/100} + ${v3} \\cdot ${p3/100}$`,
          `$= ${v1 * p1 / 100} + ${v2 * p2 / 100} + ${v3 * p3 / 100} = ${soluteTotal / 100}$`,
          `Объём: $${volTotal}$ л`,
          `Концентрация: $\\frac{${soluteTotal / 100}}{${volTotal}} \\cdot 100\\% = \\frac{${soluteTotal}}{${volTotal}}\\%$`,
        ],
        answer: `$\\approx ${conc.toFixed(1)}\\%$`,
      }
    }
  }
}

// ── Work Problems (Работа) ──
export function generateWorkProblems(d: number): Problem {
  switch (d) {
    case 1: {
      // Рабочий делает работу за a часов. Какая часть за 1 час?
      const a = randomInt(3, 12)
      return {
        topic: 'Задачи на работу', difficulty: d,
        problem: `Рабочий выполняет всю работу за $${a}$ ч. Какую часть работы он выполнит за $1$ ч?`,
        steps: [`За $1$ ч выполняется $\\frac{1}{${a}}$ часть работы`],
        answer: `$\\frac{1}{${a}}$`,
      }
    }
    case 2: {
      // Двое рабочих вместе
      const a = randomInt(3, 10), b = randomInt(3, 10)
      const num = a * b, den = a + b
      const g = gcd(num, den)
      return {
        topic: 'Задачи на работу', difficulty: d,
        problem: `Первый рабочий выполняет работу за $${a}$ ч, второй — за $${b}$ ч. За сколько часов они выполнят работу вместе?`,
        steps: [
          `Скорость первого: $\\frac{1}{${a}}$, второго: $\\frac{1}{${b}}$`,
          `Вместе: $\\frac{1}{${a}} + \\frac{1}{${b}} = \\frac{${a + b}}{${a * b}}$`,
          `Время: $\\frac{${num}}{${den}}$ ч${g > 1 ? ` $= \\frac{${num / g}}{${den / g}}$ ч` : ''}`,
        ],
        answer: `$\\frac{${num / g}}{${den / g}}$ ч`,
      }
    }
    case 3: {
      // Трубы: одна наполняет за a ч, другая опустошает за b ч (b > a so it fills)
      const a = randomInt(3, 8)
      const b = a + randomInt(2, 6) // drain is slower than fill
      const num = a * b, den = b - a
      const g = gcd(num, den)
      return {
        topic: 'Задачи на работу', difficulty: d,
        problem: `Одна труба наполняет бассейн за $${a}$ ч, другая опустошает за $${b}$ ч. За сколько часов наполнится бассейн при одновременной работе обеих труб?`,
        steps: [
          `Скорость наполнения: $\\frac{1}{${a}}$, скорость опустошения: $\\frac{1}{${b}}$`,
          `Совместная: $\\frac{1}{${a}} - \\frac{1}{${b}} = \\frac{${b} - ${a}}{${a * b}} = \\frac{${den}}{${num}}$`,
          `Время: $\\frac{${num}}{${den}}$ ч${g > 1 ? ` $= \\frac{${num / g}}{${den / g}}$ ч` : ''}`,
        ],
        answer: `$\\frac{${num / g}}{${den / g}}$ ч`,
      }
    }
    case 4: {
      // Начали вместе, один ушёл после t часов
      const a = randomInt(4, 10), b = randomInt(4, 10)
      const t = randomInt(1, Math.min(a, b) - 1) // hours they work together
      // Together they do t*(1/a + 1/b) = t(a+b)/(ab)
      // Remaining: 1 - t(a+b)/(ab) = (ab - t(a+b))/(ab)
      // First finishes alone: remaining / (1/a) = a * remaining
      const togetherNum = t * (a + b), togetherDen = a * b
      const remainNum = a * b - t * (a + b)
      // Time for first alone: remainNum / (togetherDen) * a = remainNum * a / togetherDen = remainNum / b... no
      // remaining fraction = remainNum / togetherDen
      // first does 1/a per hour => time = (remainNum / togetherDen) / (1/a) = remainNum * a / togetherDen = remainNum / b
      const aloneNum = remainNum, aloneDen = b // time for first to finish remaining
      const g = gcd(Math.abs(aloneNum), aloneDen)
      const aloneStr = aloneNum % aloneDen === 0 ? `${aloneNum / aloneDen}` : `\\frac{${aloneNum / g}}{${aloneDen / g}}`
      const totalNum = t * aloneDen + aloneNum, totalDen = aloneDen
      const gT = gcd(Math.abs(totalNum), totalDen)
      const totalStr = totalNum % totalDen === 0 ? `${totalNum / totalDen}` : `\\frac{${totalNum / gT}}{${totalDen / gT}}`
      return {
        topic: 'Задачи на работу', difficulty: d,
        problem: `Первый рабочий выполняет работу за $${a}$ ч, второй — за $${b}$ ч. Они начали вместе, но через $${t}$ ч второй ушёл. За сколько часов всего выполнена работа?`,
        steps: [
          `За $${t}$ ч вместе: $${t}\\left(\\frac{1}{${a}}+\\frac{1}{${b}}\\right) = \\frac{${togetherNum}}{${togetherDen}}$`,
          `Осталось: $1 - \\frac{${togetherNum}}{${togetherDen}} = \\frac{${remainNum}}{${togetherDen}}$`,
          `Первый доделывает: $\\frac{${remainNum}}{${togetherDen}} \\div \\frac{1}{${a}} = ${aloneStr}$ ч`,
          `Общее время: $${t} + ${aloneStr} = ${totalStr}$ ч`,
        ],
        answer: `$${totalStr}$ ч`,
      }
    }
    default: {
      // d=5: Три рабочих, один начал позже
      const a = randomInt(4, 10), b = randomInt(4, 10), c = randomInt(4, 10)
      const delay = randomInt(1, 2) // third worker starts `delay` hours later
      // First two work for T hours, third works for (T - delay) hours
      // T/a + T/b + (T - delay)/c = 1
      // T(1/a + 1/b + 1/c) = 1 + delay/c
      // T = (1 + delay/c) / (1/a + 1/b + 1/c) = (c + delay) / (c*(1/a+1/b+1/c))
      // = (c + delay) * abc / (bc + ac + ab)
      const sumRateNum = b * c + a * c + a * b // numerator of 1/a+1/b+1/c (denom = abc)
      const tNum = (c + delay) * a * b // T = tNum / sumRateNum
      const tDen = sumRateNum
      const g = tDen !== 0 ? gcd(Math.abs(tNum), Math.abs(tDen)) : 1
      const tStr = tNum % tDen === 0 ? `${tNum / tDen}` : `\\frac{${tNum / g}}{${tDen / g}}`
      return {
        topic: 'Задачи на работу', difficulty: d,
        problem: `Первый делает работу за $${a}$ ч, второй — за $${b}$ ч, третий — за $${c}$ ч. Первый и второй начали вместе, третий присоединился через $${delay}$ ч. За сколько часов выполнена работа?`,
        steps: [
          `Пусть $T$ — общее время`,
          `$\\frac{T}{${a}} + \\frac{T}{${b}} + \\frac{T - ${delay}}{${c}} = 1$`,
          `$T\\left(\\frac{1}{${a}} + \\frac{1}{${b}} + \\frac{1}{${c}}\\right) = 1 + \\frac{${delay}}{${c}}$`,
          `$T \\cdot \\frac{${sumRateNum}}{${a * b * c}} = \\frac{${c + delay}}{${c}}$`,
          `$T = ${tStr}$ ч`,
        ],
        answer: `$T = ${tStr}$ ч`,
      }
    }
  }
}

// ── Cubic Equations ──
export function generateCubicEquations(d: number): Problem {
  switch (d) {
    case 1: {
      // x³ = a³ => x = a
      const a = randomInt(2, 6)
      const val = a * a * a
      return {
        topic: 'Кубические уравнения', difficulty: d,
        problem: `Решите: $x^3 = ${val}$`,
        steps: [`$x = \\sqrt[3]{${val}} = ${a}$`],
        answer: `$x = ${a}$`,
      }
    }
    case 2: {
      // x³ - a³ = 0 => x³ = a³
      const a = randomInt(2, 5)
      const val = a * a * a
      return {
        topic: 'Кубические уравнения', difficulty: d,
        problem: `Решите: $x^3 - ${val} = 0$`,
        steps: [`$x^3 = ${val}$`, `$x = \\sqrt[3]{${val}} = ${a}$`],
        answer: `$x = ${a}$`,
      }
    }
    case 3: {
      // x³ + bx² + cx = 0 => x(x² + bx + c) = 0
      // Roots: 0, r1, r2
      const r1 = nonZeroRandom(-5, 5), r2 = nonZeroRandom(-5, 5)
      const b = -(r1 + r2), c = r1 * r2
      return {
        topic: 'Кубические уравнения', difficulty: d,
        problem: `Решите: $x^3 ${signStr(b)}x^2 ${signStr(c)}x = 0$`,
        steps: [
          `$x(x^2 ${signStr(b)}x ${signStr(c)}) = 0$`,
          `$x = 0$ или $x^2 ${signStr(b)}x ${signStr(c)} = 0$`,
          `$D = ${b * b} - ${4 * c} = ${b * b - 4 * c}$`,
          `Корни квадратного: $x = ${r1}$, $x = ${r2}$`,
        ],
        answer: r1 === r2
          ? `$x = 0,\\ x = ${r1}$`
          : `$x = 0,\\ x = ${r1},\\ x = ${r2}$`,
      }
    }
    case 4: {
      // x³ - (p+q+r)x² + (pq+pr+qr)x - pqr = 0 with roots p, q, r (small integers)
      const roots = [1, 2, 3]
      const p = roots[0], q = roots[1], r = roots[2]
      const s1 = p + q + r       // 6
      const s2 = p*q + p*r + q*r // 11
      const s3 = p * q * r       // 6
      return {
        topic: 'Кубические уравнения', difficulty: d,
        problem: `Решите: $x^3 - ${s1}x^2 + ${s2}x - ${s3} = 0$`,
        steps: [
          `Пробуем $x=1$: $1 - ${s1} + ${s2} - ${s3} = ${1 - s1 + s2 - s3}$ ✓`,
          `Делим на $(x-1)$: $x^2 - ${q + r}x + ${q * r} = 0$`,
          `$(x - ${q})(x - ${r}) = 0$`,
        ],
        answer: `$x = ${p},\\ x = ${q},\\ x = ${r}$`,
      }
    }
    default: {
      // d=5: ax³ + bx² + cx + d = 0 (one rational root, then quadratic)
      // Build: 2(x - r1)(x² + px + q) where discriminant of quad >= 0
      const r1 = nonZeroRandom(-3, 3)
      const r2 = nonZeroRandom(-3, 3), r3 = nonZeroRandom(-3, 3)
      // 2(x - r1)(x - r2)(x - r3)
      const a = 2
      const s1 = r1 + r2 + r3
      const s2 = r1*r2 + r1*r3 + r2*r3
      const s3 = r1*r2*r3
      // 2x³ - 2s1·x² + 2s2·x - 2s3
      const cb = -a * s1, cc = a * s2, cd = -a * s3
      return {
        topic: 'Кубические уравнения', difficulty: d,
        problem: `Решите: $${a}x^3 ${signStr(cb)}x^2 ${signStr(cc)}x ${signStr(cd)} = 0$`,
        steps: [
          `Пробуем $x = ${r1}$: $${a}\\cdot${r1**3} ${signStr(cb)}\\cdot${r1**2} ${signStr(cc)}\\cdot${r1} ${signStr(cd)} = 0$ ✓`,
          `Делим на $(x ${signStr(-r1)})$`,
          `$${a}(x ${signStr(-r1)})(x ${signStr(-r2)})(x ${signStr(-r3)}) = 0$`,
        ],
        answer: r1 === r2 && r2 === r3
          ? `$x = ${r1}$`
          : r1 === r2 || r1 === r3 || r2 === r3
            ? `$x \\in \\{${[r1, r2, r3].filter((v, i, arr) => arr.indexOf(v) === i).sort((u, v) => u - v).join(',\\ ')}\\}$`
            : `$x = ${[r1, r2, r3].sort((u, v) => u - v).join(',\\ x = ')}$`,
      }
    }
  }
}
