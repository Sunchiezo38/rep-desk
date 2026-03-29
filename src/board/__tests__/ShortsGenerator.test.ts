import { describe, it, expect } from 'vitest'
import { analyzeForShorts } from '../shorts/ShortsGenerator'
import type { ReplayEvent } from '../replay/ReplayRecorder'

describe('ShortsGenerator', () => {
  it('returns empty for no events', () => {
    expect(analyzeForShorts([])).toHaveLength(0)
  })

  it('finds candidates for long session', () => {
    const events: ReplayEvent[] = []
    for (let t = 0; t < 300_000; t += 500) {
      events.push({ timestamp: t, type: 'stroke_end', data: { points: [0, 0, 10, 10] } })
    }
    events.push({ timestamp: 150_000, type: 'latex_add', data: { latex: 'x^2' } })
    const candidates = analyzeForShorts(events)
    expect(candidates.length).toBeGreaterThan(0)
    expect(candidates[0].score).toBeGreaterThan(0)
  })

  it('limits to max 5 candidates', () => {
    const events: ReplayEvent[] = []
    for (let t = 0; t < 600_000; t += 100) {
      events.push({ timestamp: t, type: 'stroke_end', data: {} })
    }
    const candidates = analyzeForShorts(events)
    expect(candidates.length).toBeLessThanOrEqual(5)
  })
})
