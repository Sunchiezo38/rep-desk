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
  { id: 'stereometry', name: 'Стереометрия', generate: gen.generateStereometry },
  { id: 'coord_geometry', name: 'Координатная геометрия', generate: gen.generateCoordGeometry },
  { id: 'absolute_value', name: 'Модуль числа', generate: gen.generateAbsoluteValue },
  { id: 'exponential', name: 'Показательные уравнения', generate: gen.generateExponential },
  { id: 'exp_inequalities', name: 'Показательные неравенства', generate: gen.generateExponentialInequalities },
  { id: 'irrational', name: 'Иррациональные уравнения', generate: gen.generateIrrational },
  { id: 'word_problems', name: 'Текстовые задачи', generate: gen.generateWordProblems },
  { id: 'mixtures', name: 'Задачи на смеси', generate: gen.generateMixtures },
  { id: 'work_problems', name: 'Задачи на работу', generate: gen.generateWorkProblems },
  { id: 'cubic', name: 'Кубические уравнения', generate: gen.generateCubicEquations },
]
