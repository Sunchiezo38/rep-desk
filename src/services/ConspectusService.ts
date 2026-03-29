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

export async function generateConspectus(
  transcript: TranscriptResult,
  lessonTitle: string,
  pageSnapshots: string[],
): Promise<Conspectus> {
  await new Promise(r => setTimeout(r, 3000))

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
