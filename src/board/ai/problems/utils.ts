export function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

export function nonZeroRandom(min: number, max: number): number {
  let n = 0
  while (n === 0) n = randomInt(min, max)
  return n
}

export function signStr(n: number): string {
  return n >= 0 ? `+ ${n}` : `- ${Math.abs(n)}`
}

export function fractionStr(num: number, den: number): string {
  if (den === 1) return String(num)
  return `\\frac{${num}}{${den}}`
}

export function gcd(a: number, b: number): number {
  a = Math.abs(a); b = Math.abs(b)
  while (b) { [a, b] = [b, a % b] }
  return a
}

export interface Problem {
  topic: string
  difficulty: number
  problem: string
  steps: string[]
  answer: string
}
