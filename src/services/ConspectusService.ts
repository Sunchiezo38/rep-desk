import type { TranscriptResult } from './SttService'

export interface Conspectus {
  id: string
  lessonId: string
  topic: string
  keyPoints: string[]
  formulas: string[]
  markdown: string
  createdAt: Date
}

const API_BASE = '/api'

export function escapeHtml(s: string): string {
  return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
}

export function buildConspectusFromBoard(
  lessonTitle: string,
  transcript: TranscriptResult,
  _pageSnapshots: string[],
  lessonId?: string,
): Conspectus {
  const topic = lessonTitle || 'Урок'
  const durationMin = Math.round(transcript.durationSeconds / 60)

  // Load board data strictly for the given lessonId
  let boardPages: Array<{
    pageNumber?: number
    strokes?: Array<{ id: string }>
    texts?: Array<{ y: number; text: string; fontSize: number }>
    latexObjects?: Array<{ y: number; latex: string }>
    shapes?: Array<{ id: string }>
    annotations?: Array<{ type: string }>
  }> = []
  try {
    const key = lessonId ? `board_${lessonId}` : null
    const raw = key ? localStorage.getItem(key) : null
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed?.pages?.length > 0) {
        boardPages = parsed.pages
      }
    }
  } catch { /* ignore parse errors */ }

  let md = `# ${topic}\n\n**Дата:** ${new Date().toLocaleDateString('ru-RU')}\n**Продолжительность:** ${durationMin || '<1'} мин\n\n---\n\n`

  const allFormulas: string[] = []
  const allKeyPoints: string[] = []
  let totalStrokes = 0, totalTexts = 0, totalFormulas = 0, totalShapes = 0
  let hasChecks = false

  if (boardPages.length > 0) {
    for (const page of boardPages) {
      totalStrokes += (page.strokes?.length ?? 0)
      totalShapes += (page.shapes?.length ?? 0)

      const items = [
        ...(page.texts || []).map(t => ({ y: t.y, type: 'text' as const, content: t.text, fontSize: t.fontSize })),
        ...(page.latexObjects || []).map(f => ({ y: f.y, type: 'formula' as const, content: f.latex })),
      ].sort((a, b) => a.y - b.y)

      if (items.length === 0 && (page.strokes?.length ?? 0) === 0) continue
      md += `## Страница ${page.pageNumber ?? '?'}\n\n`

      for (const item of items) {
        if (item.type === 'formula') {
          md += `$$${item.content}$$\n\n`
          allFormulas.push(item.content)
          totalFormulas++
        } else {
          totalTexts++
          const safe = escapeHtml(item.content)
          if (item.fontSize >= 24) {
            md += `### ${safe}\n\n`
            allKeyPoints.push(safe)
          } else {
            md += `${safe}\n\n`
          }
        }
      }

      // Check for annotation marks
      for (const ann of page.annotations ?? []) {
        if (ann.type === 'check' || ann.type === 'cross') hasChecks = true
      }
    }
  }

  // Statistics
  md += `---\n\n## Статистика\n\n`
  md += `- Штрихов: ${totalStrokes}\n`
  md += `- Текстов: ${totalTexts}\n`
  md += `- Формул: ${totalFormulas}\n`
  md += `- Фигур: ${totalShapes}\n`
  if (hasChecks) md += `- ✓✗ Проверенные задачи на доске\n`
  md += `\n`

  // Teacher notes
  const notes = localStorage.getItem(`notes_${lessonId}`)
  if (notes && notes.trim()) {
    md += `## Заметки преподавателя\n\n${escapeHtml(notes.trim())}\n\n`
  }

  // Transcript if available
  if (transcript.segments.length > 0) {
    md += `## Расшифровка\n\n`
    md += transcript.segments.map(s => `> ${s.text}`).join('\n>\n')
    md += `\n\n`
  }

  if (totalTexts === 0 && totalFormulas === 0 && totalStrokes === 0) {
    md += `\n> Добавьте материал на доску для подробного конспекта\n\n`
  }

  md += `---\n*Сгенерировано автоматически — Rep Desk*\n`

  return {
    id: crypto.randomUUID(),
    lessonId: '',
    topic,
    keyPoints: allKeyPoints,
    formulas: allFormulas,
    markdown: md,
    createdAt: new Date(),
  }
}

async function fetchConspectusFromBackend(lessonId: string): Promise<string> {
  // Generate on backend
  const createResp = await fetch(`${API_BASE}/lessons/${lessonId}/conspectus`, {
    method: 'POST',
  })
  if (!createResp.ok) throw new Error(`Create conspectus failed: ${createResp.status}`)
  const data = await createResp.json()
  return data.conspectus as string
}

export async function generateConspectus(
  transcript: TranscriptResult,
  lessonTitle: string,
  pageSnapshots: string[],
  lessonId?: string,
): Promise<Conspectus> {
  const topic = lessonTitle || 'Квадратные уравнения'

  if (lessonId) {
    try {
      const markdown = await fetchConspectusFromBackend(lessonId)
      return {
        id: crypto.randomUUID(),
        lessonId,
        topic,
        keyPoints: [],
        formulas: [],
        markdown,
        createdAt: new Date(),
      }
    } catch {
      // Backend offline — fall through to mock
    }
  }

  // Build from real board data
  await new Promise(r => setTimeout(r, 1000))
  return buildConspectusFromBoard(lessonTitle, transcript, pageSnapshots, lessonId)
}
