import type { ReplayEvent } from './ReplayRecorder'

export interface Highlight {
  timestamp: number
  duration: number
  type: 'formula_written' | 'problem_solved' | 'key_explanation' | 'error_corrected' | 'new_topic'
  description: string
  pageNumber: number
}

export function detectHighlights(events: ReplayEvent[]): Highlight[] {
  const highlights: Highlight[] = []

  for (let i = 0; i < events.length; i++) {
    const e = events[i]

    if (e.type === 'latex_add') {
      const latex = (e.data as { latex?: string })?.latex ?? ''
      highlights.push({
        timestamp: e.timestamp,
        duration: 0,
        type: 'formula_written',
        description: `Формула: ${latex.slice(0, 30)}`,
        pageNumber: 1,
      })
    }

    if (e.type === 'text_add') {
      const text = (e.data as { text?: string })?.text ?? ''
      if (text.length > 50) {
        highlights.push({
          timestamp: e.timestamp,
          duration: 0,
          type: 'key_explanation',
          description: `Текст: ${text.slice(0, 40)}...`,
          pageNumber: 1,
        })
      }
    }

    if (e.type === 'page_switch') {
      // Check if idle before page switch
      if (i > 0 && e.timestamp - events[i - 1].timestamp > 60_000) {
        highlights.push({
          timestamp: e.timestamp,
          duration: 0,
          type: 'new_topic',
          description: 'Новая тема / страница',
          pageNumber: 1,
        })
      }
    }

    // Error corrected: erase followed by redraw within 30s
    if (e.type === 'erase' && i + 1 < events.length) {
      const next = events[i + 1]
      if (next.type === 'stroke_end' && next.timestamp - e.timestamp < 30_000) {
        highlights.push({
          timestamp: e.timestamp,
          duration: next.timestamp - e.timestamp,
          type: 'error_corrected',
          description: 'Исправление ошибки',
          pageNumber: 1,
        })
      }
    }
  }

  return highlights
}

export function formatTimestamp(ms: number): string {
  const sec = Math.floor(ms / 1000)
  return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`
}
