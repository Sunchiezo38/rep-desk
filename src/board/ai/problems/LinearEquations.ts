import { randomInt, nonZeroRandom, signStr, type Problem } from './utils'

export function generate(difficulty: number): Problem {
  if (difficulty <= 2) {
    const a = nonZeroRandom(-5, 5)
    const x = randomInt(-10, 10)
    const b = randomInt(-20, 20)
    const c = a * x + b
    return {
      topic: 'Линейные уравнения', difficulty,
      problem: `Решите: $${a}x ${signStr(b)} = ${c}$`,
      steps: [`$${a}x = ${c} ${signStr(-b)}$`, `$${a}x = ${c - b}$`, `$x = ${x}$`],
      answer: `$x = ${x}$`,
    }
  }
  if (difficulty <= 4) {
    const a = nonZeroRandom(-8, 8), c2 = nonZeroRandom(-8, 8)
    const x = randomInt(-10, 10)
    const b = randomInt(-15, 15)
    const d = (a - c2) * x + b
    return {
      topic: 'Линейные уравнения', difficulty,
      problem: `Решите: $${a}x ${signStr(b)} = ${c2}x ${signStr(d)}$`,
      steps: [`$${a - c2}x = ${d} ${signStr(-b)}$`, `$x = ${x}$`],
      answer: `$x = ${x}$`,
    }
  }
  const a = nonZeroRandom(2, 6), b = nonZeroRandom(2, 6)
  const x = randomInt(1, 10)
  return {
    topic: 'Линейные уравнения', difficulty,
    problem: `Решите: $\\frac{x ${signStr(randomInt(1, 5))}}{${a}} = \\frac{${x * a + randomInt(1, 3)}}{${b}}$`,
    steps: ['Крест-накрест умножаем', `$x = ${x}$`],
    answer: `$x = ${x}$`,
  }
}
