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

function buildMockConspectus(
  lessonTitle: string,
  transcript: TranscriptResult,
  pageSnapshots: string[],
): Conspectus {
  const topic = lessonTitle || 'Квадратные уравнения'
  const durationMin = Math.round(transcript.durationSeconds / 60)

  const markdown = `# Конспект урока

**Тема:** ${topic}
**Дата:** ${new Date().toLocaleDateString('ru-RU')}
**Продолжительность:** ${durationMin || '<1'} мин

---

## Ключевые тезисы

1. Квадратное уравнение — уравнение вида $ax^2 + bx + c = 0$, где $a \\neq 0$
2. Дискриминант $D = b^2 - 4ac$ определяет количество корней
3. При $D > 0$ — два различных корня
4. Формула корней: $x_{1,2} = \\frac{-b \\pm \\sqrt{D}}{2a}$

## Формулы

- $ax^2 + bx + c = 0$
- $D = b^2 - 4ac$
- $x_{1,2} = \\frac{-b \\pm \\sqrt{D}}{2a}$

## Расшифровка

${transcript.segments.map(s => `> ${s.text}`).join('\n>\n')}

## Доска

${pageSnapshots.length > 0 ? pageSnapshots.map((_, i) => `**Страница ${i + 1}**\n\n![page_${i + 1}](page_${i + 1})`).join('\n\n') : '*Нет скриншотов*'}

---

*Конспект сгенерирован автоматически*
`

  return {
    id: crypto.randomUUID(),
    lessonId: '',
    topic,
    keyPoints: [
      'Квадратное уравнение вида ax² + bx + c = 0',
      'Дискриминант D = b² - 4ac',
      'Два корня при D > 0',
      'Формула корней x = (-b ± √D) / 2a',
    ],
    formulas: [
      'ax^2 + bx + c = 0',
      'D = b^2 - 4ac',
      'x_{1,2} = \\frac{-b \\pm \\sqrt{D}}{2a}',
    ],
    markdown,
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

  // Mock fallback
  await new Promise(r => setTimeout(r, 3000))
  return buildMockConspectus(lessonTitle, transcript, pageSnapshots)
}
