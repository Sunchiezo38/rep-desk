import type { ReplayEvent } from '../replay/ReplayRecorder'

export interface ShortCandidate {
  startMs: number
  endMs: number
  score: number
  type: string
}

const ANNOTATION_TYPES = new Set([
  'text_add', 'text_edit', 'latex_add', 'shape_add', 'hint_shown',
])

export function analyzeForShorts(events: ReplayEvent[]): ShortCandidate[] {
  if (events.length === 0) return []
  const totalMs = events[events.length - 1].timestamp
  const candidates: ShortCandidate[] = []

  for (let start = 0; start < totalMs - 30000; start += 10000) {
    for (const dur of [30000, 45000, 60000]) {
      const end = start + dur
      if (end > totalMs) continue
      const windowEvents = events.filter(e => e.timestamp >= start && e.timestamp <= end)
      if (windowEvents.length === 0) continue

      const durSec = dur / 1000

      // Activity density: events per second, capped at 1
      const activityDensity = Math.min(windowEvents.length / (durSec * 3), 1)

      // Formula presence (+0.3)
      const hasFormula = windowEvents.some(e => e.type === 'latex_add') ? 0.3 : 0

      // Annotation events (+0.25) — proportion of events that are annotation-like, capped at 0.25
      const annotationCount = windowEvents.filter(e => ANNOTATION_TYPES.has(e.type)).length
      const annotationScore = Math.min((annotationCount / windowEvents.length) * 0.5, 0.25)

      // Event variety (+0.15) — unique types / 8, capped at 0.15
      const uniqueTypes = new Set(windowEvents.map(e => e.type)).size
      const varietyScore = Math.min((uniqueTypes / 8) * 0.15, 0.15)

      // Combined score
      const score = activityDensity * 0.3 + hasFormula + annotationScore + varietyScore

      // Determine type label
      let type = 'drawing'
      if (hasFormula > 0) type = 'formula'
      else if (annotationCount > windowEvents.length * 0.3) type = 'annotation'

      if (score > 0.3) {
        candidates.push({ startMs: start, endMs: end, score, type })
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
