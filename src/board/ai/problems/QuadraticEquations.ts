import { randomInt, nonZeroRandom, signStr, type Problem } from './utils'

export function generate(difficulty: number): Problem {
  const x1 = randomInt(-8, 8), x2 = randomInt(-8, 8)
  const a = difficulty >= 3 ? nonZeroRandom(2, 4) : 1
  const b = -a * (x1 + x2), c = a * x1 * x2
  const D = b * b - 4 * a * c
  return {
    topic: 'Квадратные уравнения', difficulty,
    problem: `Решите: $${a === 1 ? '' : a}x^2 ${signStr(b)}x ${signStr(c)} = 0$`,
    steps: [
      `$a=${a},\\ b=${b},\\ c=${c}$`,
      `$D = ${b}^2 - 4 \\cdot ${a} \\cdot ${c} = ${D}$`,
      D > 0 ? `$x_1 = ${x1},\\ x_2 = ${x2}$` : D === 0 ? `$x = ${x1}$` : 'Нет действительных корней',
    ],
    answer: D > 0 ? `$x_1 = ${Math.min(x1, x2)},\\ x_2 = ${Math.max(x1, x2)}$` : `$x = ${x1}$`,
  }
}
