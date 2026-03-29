import type { ReplayEvent } from '../replay/ReplayRecorder'

export interface ShortCandidate {
  startMs: number
  endMs: number
  score: number
  type: string
}

export function analyzeForShorts(events: ReplayEvent[]): ShortCandidate[] {
  if (events.length === 0) return []
  const totalMs = events[events.length - 1].timestamp
  const candidates: ShortCandidate[] = []

  for (let start = 0; start < totalMs - 30000; start += 10000) {
    for (const dur of [30000, 45000, 60000]) {
      const end = start + dur
      if (end > totalMs) continue
      const windowEvents = events.filter(e => e.timestamp >= start && e.timestamp <= end)
      const activity = Math.min(windowEvents.length / (dur / 1000 * 3), 1)
      const hasFormula = windowEvents.some(e => e.type === 'latex_add')
      const variety = new Set(windowEvents.map(e => e.type)).size / 5
      const score = activity * 0.4 + (hasFormula ? 0.3 : 0) + variety * 0.3
      if (score > 0.3) {
        candidates.push({ startMs: start, endMs: end, score, type: hasFormula ? 'formula' : 'drawing' })
      }
    }
  }

  // Deduplicate: remove overlapping, keep highest score
  const sorted = candidates.sort((a, b) => b.score - a.score)
  const result: ShortCandidate[] = []
  for (const c of sorted) {
    if (!result.some(r => c.startMs < r.endMs && c.endMs > r.startMs)) {
      result.push(c)
    }
    if (result.length >= 5) break
  }
  return result
}
