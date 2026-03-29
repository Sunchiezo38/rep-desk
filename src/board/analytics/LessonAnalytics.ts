import type { ReplayEvent } from '../replay/ReplayRecorder'
import type { BoardState } from '../BoardState'

export interface LessonMetrics {
  duration_minutes: number
  total_strokes: number
  total_texts: number
  total_formulas: number
  total_shapes: number
  pages_used: number
  eraser_actions: number
  tools_usage: Record<string, number>
}

export function collectMetricsFromReplay(events: ReplayEvent[]): LessonMetrics {
  const toolCounts: Record<string, number> = {}
  let strokes = 0
  let texts = 0
  let formulas = 0
  let shapes = 0
  let erases = 0

  for (const e of events) {
    switch (e.type) {
      case 'stroke_end':
        strokes++
        toolCounts['pen'] = (toolCounts['pen'] ?? 0) + 1
        break
      case 'text_add':
        texts++
        toolCounts['text'] = (toolCounts['text'] ?? 0) + 1
        break
      case 'latex_add':
        formulas++
        toolCounts['latex'] = (toolCounts['latex'] ?? 0) + 1
        break
      case 'shape_add':
        shapes++
        toolCounts['shape'] = (toolCounts['shape'] ?? 0) + 1
        break
      case 'erase':
        erases++
        toolCounts['eraser'] = (toolCounts['eraser'] ?? 0) + 1
        break
    }
  }

  const durationMs = events.length > 0 ? events[events.length - 1].timestamp : 0

  return {
    duration_minutes: Math.round(durationMs / 60_000),
    total_strokes: strokes,
    total_texts: texts,
    total_formulas: formulas,
    total_shapes: shapes,
    pages_used: 0, // set from boardState
    eraser_actions: erases,
    tools_usage: toolCounts,
  }
}

export function collectMetricsFromBoard(boardState: BoardState, durationMinutes: number): LessonMetrics {
  const pages = boardState.getPages()
  let strokes = 0, texts = 0, formulas = 0, shapes = 0

  for (const p of pages) {
    strokes += p.strokes.length
    texts += p.texts.length
    formulas += p.latexObjects.length
    shapes += p.shapes.length
  }

  return {
    duration_minutes: durationMinutes,
    total_strokes: strokes,
    total_texts: texts,
    total_formulas: formulas,
    total_shapes: shapes,
    pages_used: pages.filter(p => p.strokes.length + p.texts.length + p.latexObjects.length + p.shapes.length > 0).length,
    eraser_actions: 0,
    tools_usage: {},
  }
}

export function saveMetrics(lessonId: string, metrics: LessonMetrics) {
  try {
    localStorage.setItem(`analytics_${lessonId}`, JSON.stringify(metrics))
  } catch { /* ok */ }
}

export function loadMetrics(lessonId: string): LessonMetrics | null {
  try {
    const raw = localStorage.getItem(`analytics_${lessonId}`)
    if (raw) return JSON.parse(raw)
  } catch { /* ok */ }
  return null
}
