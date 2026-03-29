import { describe, it, expect } from 'vitest'
import { PROBLEM_TOPICS } from '../ai/problems/index'

describe('Problem Generators', () => {
  for (const topic of PROBLEM_TOPICS) {
    for (const difficulty of [1, 2, 3, 4, 5]) {
      it(`${topic.name} difficulty ${difficulty} generates valid problem`, () => {
        const problem = topic.generate(difficulty)
        expect(problem.problem).toBeTruthy()
        expect(problem.answer).toBeTruthy()
        expect(problem.steps.length).toBeGreaterThan(0)
        expect(problem.topic).toBeTruthy()
      })
    }
  }
})
