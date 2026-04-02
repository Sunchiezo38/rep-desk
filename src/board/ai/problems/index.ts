import type { Problem } from './utils'
import { generate as linear } from './LinearEquations'
import { generate as quadratic } from './QuadraticEquations'
import * as gen from './generators'

export type { Problem }

export interface ProblemTopic {
  id: string
  name: string
  generate: (difficulty: number) => Problem
}

export const PROBLEM_TOPICS: ProblemTopic[] = [
  { id: 'linear', name: 'Линейные уравнения', generate: linear },
  { id: 'quadratic', name: 'Квадратные уравнения', generate: quadratic },
  { id: 'systems', name: 'Системы уравнений', generate: gen.generateSystems },
  { id: 'inequalities', name: 'Неравенства', generate: gen.generateInequalities },
  { id: 'trigonometry', name: 'Тригонометрия', generate: gen.generateTrigonometry },
  { id: 'derivatives', name: 'Производные', generate: gen.generateDerivatives },
  { id: 'integrals', name: 'Интегралы', generate: gen.generateIntegrals },
  { id: 'geometry', name: 'Геометрия', generate: gen.generateGeometry },
  { id: 'percentages', name: 'Проценты', generate: gen.generatePercentages },
  { id: 'fractions', name: 'Дроби', generate: gen.generateFractions },
  { id: 'powers', name: 'Степени', generate: gen.generatePowers },
  { id: 'logarithms', name: 'Логарифмы', generate: gen.generateLogarithms },
  { id: 'sequences', name: 'Последовательности', generate: gen.generateSequences },
  { id: 'probability', name: 'Вероятность', generate: gen.generateProbability },
  { id: 'combinatorics', name: 'Комбинаторика', generate: gen.generateCombinatorics },
]
