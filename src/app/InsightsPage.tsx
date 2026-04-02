import { useMemo } from 'react'
import { SVGBarChart } from '../shared/charts/SVGBarChart'
import { SVGPieChart } from '../shared/charts/SVGPieChart'
import { SVGLineChart } from '../shared/charts/SVGLineChart'
import { LessonManager } from './LessonManager'
import { loadMetrics } from '../board/analytics/LessonAnalytics'
import { safeParse } from '../shared/safeParse'

interface BoardPageData {
  strokes: unknown[]
  texts: unknown[]
  latexObjects: unknown[]
  shapes: unknown[]
}

function scanBoardData(lessonId: string): { strokes: number; texts: number; latex: number; shapes: number } | null {
  const raw = localStorage.getItem(`board_${lessonId}`)
  const parsed = safeParse(raw, null)
  if (parsed === null) return null
  const pages: BoardPageData[] = Array.isArray(parsed) ? parsed : (parsed as { pages?: BoardPageData[] }).pages ?? []
  let strokes = 0, texts = 0, latex = 0, shapes = 0
  for (const p of pages) {
    strokes += (p.strokes?.length ?? 0)
    texts += (p.texts?.length ?? 0)
    latex += (p.latexObjects?.length ?? 0)
    shapes += (p.shapes?.length ?? 0)
  }
  return { strokes, texts, latex, shapes }
}

function loadTimingData(lessonId: string): number {
  // Try analytics first, then replay data
  const analyticsRaw = localStorage.getItem(`analytics_${lessonId}`)
  const m = safeParse(analyticsRaw, null) as { duration_minutes?: number } | null
  if (m?.duration_minutes) return m.duration_minutes
  const replayRaw = localStorage.getItem(`replay_${lessonId}`)
  const events = safeParse<Array<{ timestamp?: number }> | null>(replayRaw, null)
  if (Array.isArray(events) && events.length > 0) {
    const lastTimestamp = events[events.length - 1].timestamp ?? 0
    return Math.round(lastTimestamp / 60_000)
  }
  return 0
}

interface LessonInsight {
  id: string
  title: string
  date: Date
  durationMinutes: number
  strokes: number
  texts: number
  latex: number
  shapes: number
}

function gatherInsights(lessonManager: LessonManager): LessonInsight[] {
  const lessons = lessonManager.getLessons()
  const insights: LessonInsight[] = []

  for (const lesson of lessons) {
    const metrics = loadMetrics(lesson.id)
    const boardData = scanBoardData(lesson.id)
    const duration = metrics?.duration_minutes ?? loadTimingData(lesson.id)

    // Use metrics if available, otherwise fall back to board scan
    const strokes = metrics?.total_strokes ?? boardData?.strokes ?? 0
    const texts = metrics?.total_texts ?? boardData?.texts ?? 0
    const latex = metrics?.total_formulas ?? boardData?.latex ?? 0
    const shapes = metrics?.total_shapes ?? boardData?.shapes ?? 0

    // Only include lessons that have some data
    if (strokes + texts + latex + shapes > 0 || duration > 0) {
      insights.push({
        id: lesson.id,
        title: lesson.title,
        date: lesson.createdAt,
        durationMinutes: duration,
        strokes,
        texts,
        latex,
        shapes,
      })
    }
  }

  return insights.sort((a, b) => a.date.getTime() - b.date.getTime())
}

function TopicsByStudentChart({ data }: { data: { student: string; topics: { name: string; count: number }[] }[] }) {
  const colors = ['#3b82f6', '#ef4444', '#22c55e', '#f59e0b', '#8b5cf6', '#06b6d4']
  const maxTotal = Math.max(...data.map(d => d.topics.reduce((s, t) => s + t.count, 0)), 1)

  return (
    <div className="rounded-xl border p-4" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}>
      <h3 className="mb-3 text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Темы по ученикам</h3>
      <svg width="100%" height={data.length * 36 + 20} viewBox={`0 0 400 ${data.length * 36 + 20}`}>
        {data.map((d, i) => {
          const total = d.topics.reduce((s, t) => s + t.count, 0)
          let x = 80
          void total
          return (
            <g key={i}>
              <text x={0} y={i * 36 + 22} fontSize={11} fill="var(--text-secondary)">{d.student.slice(0, 10)}</text>
              {d.topics.map((t, j) => {
                const w = (t.count / maxTotal) * 300
                const rect = <rect key={j} x={x} y={i * 36 + 8} width={w} height={20} rx={3} fill={colors[j % colors.length]} opacity={0.85} />
                x += w
                return rect
              })}
            </g>
          )
        })}
      </svg>
      {data.length === 0 && <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Нет данных</p>}
    </div>
  )
}

function buildTopicsByStudentData(insights: LessonInsight[]): { student: string; topics: { name: string; count: number }[] }[] {
  const studentMap = new Map<string, Map<string, number>>()

  for (const lesson of insights) {
    // Extract student name from lesson title (e.g. "Алгебра — Иванов" -> "Иванов")
    const parts = lesson.title.split('—').map(s => s.trim())
    const student = parts.length > 1 ? parts[parts.length - 1] : (parts[0] || 'Ученик')

    // Scan board data for topics
    {
      const raw = localStorage.getItem(`board_${lesson.id}`)
      const parsed = safeParse(raw, null)
      if (parsed === null) continue
      const pages: BoardPageData[] = Array.isArray(parsed) ? parsed : (parsed as { pages?: BoardPageData[] }).pages ?? []
      const allText: string[] = []
      for (const p of pages) {
        for (const t of (p.texts as { text: string }[] || [])) allText.push(t.text || '')
        for (const l of (p.latexObjects as { latex: string }[] || [])) allText.push(l.latex || '')
      }
      const combined = allText.join(' ').toLowerCase()

      const topicKeywords: Record<string, string[]> = {
        'Уравнения': ['уравнен', 'x^2', 'ax+b'],
        'Тригонометрия': ['sin', 'cos', 'tan', 'тригонометр'],
        'Геометрия': ['площадь', 'периметр', 'треугольник', 'окружность'],
        'Производные': ['производн', 'дифференц'],
        'Интегралы': ['интеграл', '\\int'],
        'Дроби': ['дроб', '\\frac'],
        'Логарифмы': ['log', 'ln', 'логарифм'],
      }

      if (!studentMap.has(student)) studentMap.set(student, new Map())
      const topics = studentMap.get(student)!

      for (const [topic, keywords] of Object.entries(topicKeywords)) {
        if (keywords.some(kw => combined.includes(kw))) {
          topics.set(topic, (topics.get(topic) || 0) + 1)
        }
      }
    }
  }

  return Array.from(studentMap.entries()).map(([student, topics]) => ({
    student,
    topics: Array.from(topics.entries()).map(([name, count]) => ({ name, count })),
  }))
}

export function InsightsPage({ onBack }: { onBack: () => void }) {
  const lessonManager = useMemo(() => new LessonManager(), [])
  const insights = useMemo(() => gatherInsights(lessonManager), [lessonManager])

  // --- KPI calculations ---
  const totalLessons = insights.length
  const totalMinutes = insights.reduce((s, i) => s + i.durationMinutes, 0)
  const totalHours = Math.round((totalMinutes / 60) * 10) / 10
  const totalObjects = insights.reduce((s, i) => s + i.strokes + i.texts + i.latex + i.shapes, 0)
  const avgObjectsPerLesson = totalLessons > 0 ? Math.round(totalObjects / totalLessons) : 0

  const totalStrokes = insights.reduce((s, i) => s + i.strokes, 0)
  const totalTexts = insights.reduce((s, i) => s + i.texts, 0)
  const totalLatex = insights.reduce((s, i) => s + i.latex, 0)
  const totalShapes = insights.reduce((s, i) => s + i.shapes, 0)

  const toolMap: Record<string, number> = {
    'Перо': totalStrokes,
    'Текст': totalTexts,
    'LaTeX': totalLatex,
    'Фигуры': totalShapes,
  }
  const mostUsedTool = Object.entries(toolMap).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '—'

  // --- Tool Balance (Pie chart) ---
  const otherCount = Math.max(0, totalObjects - totalStrokes - totalTexts - totalLatex - totalShapes)
  const toolPieData = [
    { label: 'Перо', value: totalStrokes },
    { label: 'Текст', value: totalTexts },
    { label: 'LaTeX', value: totalLatex },
    { label: 'Фигуры', value: totalShapes },
    ...(otherCount > 0 ? [{ label: 'Прочее', value: otherCount }] : []),
  ].filter(d => d.value > 0)

  // --- Lesson Duration (Bar chart, last 10) ---
  const last10 = insights.slice(-10)
  const durationBarData = last10.map((ins, i) => ({
    label: ins.title.length > 6 ? ins.title.slice(0, 6) + '..' : (ins.title || `#${i + 1}`),
    value: ins.durationMinutes,
  }))

  // --- Formulas Trend (Line chart) ---
  const formulaTrendData = insights.map((ins, i) => ({
    label: `#${i + 1}`,
    value: ins.latex,
  }))

  // --- Recommendations ---
  const avgFormulas = totalLessons > 0 ? totalLatex / totalLessons : 0
  const avgDuration = totalLessons > 0 ? totalMinutes / totalLessons : 0
  const shapesPercent = totalObjects > 0 ? (totalShapes / totalObjects) * 100 : 0

  const recommendations: string[] = []
  if (avgFormulas < 3) {
    recommendations.push('Попробуйте использовать LaTeX для ключевых формул — это повысит качество конспектов.')
  }
  if (avgDuration < 30 && totalLessons > 0) {
    recommendations.push('Средняя длительность коротковата — оптимум 40-50 мин для лучшего усвоения материала.')
  }
  if (shapesPercent < 10 && totalLessons > 0) {
    recommendations.push('Используйте фигуры для визуализации — диаграммы и схемы помогают ученикам запоминать.')
  }
  recommendations.push('Отличная работа! Продолжайте в том же духе.')

  // --- Topics by Student (Chart 6) ---
  const topicsByStudentData = useMemo(() => buildTopicsByStudentData(insights), [insights])

  // --- Recommendations V2 (Chart 7) ---
  const recommendationsV2: string[] = []
  if (avgFormulas < 3) {
    recommendationsV2.push('Попробуйте использовать LaTeX для ключевых формул')
  }
  if (avgDuration < 30 && totalLessons > 0) {
    recommendationsV2.push('Средняя длительность коротковата — оптимум 40-50 мин')
  }
  if (totalShapes === 0 && totalLessons > 0) {
    recommendationsV2.push('Добавьте фигуры для визуализации')
  }
  recommendationsV2.push('Отличная работа! Продолжайте в том же духе.')

  const hasData = totalLessons > 0

  return (
    <div className="min-h-screen p-6" style={{ background: 'var(--bg-primary, #f3f4f6)', color: 'var(--text-primary, #1f2937)' }}>
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary, #1f2937)' }}>
              Аналитика преподавателя
            </h1>
            <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary, #6b7280)' }}>
              Обзор вашей активности и рекомендации
            </p>
          </div>
          <button
            className="rounded-lg border px-4 py-2 text-sm transition-colors hover:bg-[var(--bg-hover)]"
            style={{ borderColor: 'var(--border, #e5e7eb)', color: 'var(--text-secondary, #6b7280)' }}
            onClick={onBack}
          >
            &larr; Назад
          </button>
        </div>

        {!hasData && (
          <div
            className="rounded-lg border p-12 text-center"
            style={{ background: 'var(--bg-card, white)', borderColor: 'var(--border, #e5e7eb)' }}
          >
            <div className="text-4xl mb-4">📊</div>
            <h2 className="text-lg font-semibold mb-2" style={{ color: 'var(--text-primary, #1f2937)' }}>
              Нет данных для аналитики
            </h2>
            <p className="text-sm" style={{ color: 'var(--text-secondary, #6b7280)' }}>
              Проведите несколько уроков, чтобы увидеть статистику и рекомендации.
            </p>
          </div>
        )}

        {hasData && (
          <>
            {/* Section 1: KPI Cards */}
            <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {[
                { label: 'Всего уроков', value: totalLessons, color: '#3b82f6', icon: '📚' },
                { label: 'Всего часов', value: totalHours, color: '#22c55e', icon: '⏱' },
                { label: 'Ср. объектов/урок', value: avgObjectsPerLesson, color: '#8b5cf6', icon: '📐' },
                { label: 'Основной инструмент', value: mostUsedTool, color: '#f97316', icon: '🛠' },
              ].map(kpi => (
                <div
                  key={kpi.label}
                  className="rounded-lg p-4 text-center shadow-sm"
                  style={{ background: 'var(--bg-card, white)', border: '1px solid var(--border, #e5e7eb)' }}
                >
                  <div className="text-lg mb-1">{kpi.icon}</div>
                  <div className="text-2xl font-bold" style={{ color: kpi.color }}>
                    {kpi.value}
                  </div>
                  <div className="text-xs mt-1" style={{ color: 'var(--text-secondary, #6b7280)' }}>
                    {kpi.label}
                  </div>
                </div>
              ))}
            </div>

            {/* Section 2 & 3: Tool Balance + Lesson Duration */}
            <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2">
              {/* Tool Balance (Pie) */}
              <div
                className="rounded-lg p-4 shadow-sm"
                style={{ background: 'var(--bg-card, white)', border: '1px solid var(--border, #e5e7eb)' }}
              >
                <h3 className="mb-3 text-sm font-semibold" style={{ color: 'var(--text-primary, #1f2937)' }}>
                  Баланс инструментов
                </h3>
                {toolPieData.length > 0 ? (
                  <SVGPieChart data={toolPieData} width={380} height={220} />
                ) : (
                  <p className="py-8 text-center text-sm" style={{ color: 'var(--text-secondary, #6b7280)' }}>
                    Нет данных
                  </p>
                )}
              </div>

              {/* Lesson Duration (Bar) */}
              <div
                className="rounded-lg p-4 shadow-sm"
                style={{ background: 'var(--bg-card, white)', border: '1px solid var(--border, #e5e7eb)' }}
              >
                <h3 className="mb-3 text-sm font-semibold" style={{ color: 'var(--text-primary, #1f2937)' }}>
                  Длительность уроков (последние 10)
                </h3>
                {durationBarData.length > 0 ? (
                  <SVGBarChart data={durationBarData} width={380} height={220} barColor="#3b82f6" />
                ) : (
                  <p className="py-8 text-center text-sm" style={{ color: 'var(--text-secondary, #6b7280)' }}>
                    Нет данных
                  </p>
                )}
              </div>
            </div>

            {/* Section 4: Formulas Trend (Line) */}
            <div
              className="mb-6 rounded-lg p-4 shadow-sm"
              style={{ background: 'var(--bg-card, white)', border: '1px solid var(--border, #e5e7eb)' }}
            >
              <h3 className="mb-3 text-sm font-semibold" style={{ color: 'var(--text-primary, #1f2937)' }}>
                Тренд использования формул
              </h3>
              {formulaTrendData.length > 1 ? (
                <SVGLineChart data={formulaTrendData} width={760} height={220} lineColor="#8b5cf6" />
              ) : formulaTrendData.length === 1 ? (
                <div className="flex items-center gap-4 py-6">
                  <div className="text-3xl font-bold" style={{ color: '#8b5cf6' }}>{formulaTrendData[0].value}</div>
                  <div className="text-sm" style={{ color: 'var(--text-secondary, #6b7280)' }}>
                    формул в первом уроке. Проведите ещё уроки для графика тренда.
                  </div>
                </div>
              ) : (
                <p className="py-8 text-center text-sm" style={{ color: 'var(--text-secondary, #6b7280)' }}>
                  Нет данных
                </p>
              )}
            </div>

            {/* Section 5: Recommendations */}
            <div
              className="rounded-lg p-6 shadow-sm"
              style={{ background: 'var(--bg-card, white)', border: '1px solid var(--border, #e5e7eb)' }}
            >
              <h3 className="mb-4 text-sm font-semibold" style={{ color: 'var(--text-primary, #1f2937)' }}>
                Рекомендации
              </h3>
              <ul className="space-y-3">
                {recommendations.map((rec, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm" style={{ color: 'var(--text-secondary, #374151)' }}>
                    <span
                      className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                      style={{ background: i === recommendations.length - 1 ? '#22c55e' : '#3b82f6' }}
                    >
                      {i === recommendations.length - 1 ? '✓' : (i + 1)}
                    </span>
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Section 6: Topics by Student (stacked bar) */}
            <div className="mt-6">
              <TopicsByStudentChart data={topicsByStudentData} />
            </div>

            {/* Section 7: Recommendations V2 */}
            <div
              className="mt-6 rounded-lg p-6 shadow-sm"
              style={{ background: 'var(--bg-card, white)', border: '1px solid var(--border, #e5e7eb)' }}
            >
              <h3 className="mb-4 text-sm font-semibold" style={{ color: 'var(--text-primary, #1f2937)' }}>
                Советы по улучшению
              </h3>
              <ul className="space-y-3">
                {recommendationsV2.map((rec, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm" style={{ color: 'var(--text-secondary, #374151)' }}>
                    <span
                      className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                      style={{ background: i === recommendationsV2.length - 1 ? '#22c55e' : '#f59e0b' }}
                    >
                      {i === recommendationsV2.length - 1 ? '✓' : '!'}
                    </span>
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
