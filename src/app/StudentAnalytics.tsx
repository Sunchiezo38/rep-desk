import { useMemo } from 'react'
import type { LessonManager } from './LessonManager'
import { loadMetrics } from '../board/analytics/LessonAnalytics'
import { SVGBarChart } from '../shared/charts/SVGBarChart'
import { SVGLineChart } from '../shared/charts/SVGLineChart'
import { SVGPieChart } from '../shared/charts/SVGPieChart'

export function StudentAnalytics({
  lessonManager,
  onBack,
}: {
  lessonManager: LessonManager
  onBack: () => void
}) {
  const lessons = useMemo(() => lessonManager.getLessons().filter(l => l.status === 'completed'), [lessonManager])

  const allMetrics = useMemo(() =>
    lessons.map(l => ({ lesson: l, metrics: loadMetrics(l.id) })).filter(m => m.metrics),
  [lessons])

  const totalLessons = allMetrics.length
  const totalMinutes = allMetrics.reduce((s, m) => s + (m.metrics?.duration_minutes ?? 0), 0)
  const totalFormulas = allMetrics.reduce((s, m) => s + (m.metrics?.total_formulas ?? 0), 0)
  const totalStrokes = allMetrics.reduce((s, m) => s + (m.metrics?.total_strokes ?? 0), 0)

  const durationData = allMetrics.slice(-10).map((m, i) => ({
    label: `#${i + 1}`,
    value: m.metrics?.duration_minutes ?? 0,
  }))

  const toolData = [
    { label: 'Pen', value: totalStrokes },
    { label: 'Text', value: allMetrics.reduce((s, m) => s + (m.metrics?.total_texts ?? 0), 0) },
    { label: 'LaTeX', value: totalFormulas },
    { label: 'Shapes', value: allMetrics.reduce((s, m) => s + (m.metrics?.total_shapes ?? 0), 0) },
  ]

  return (
    <div className="min-h-screen p-6" style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>
      <div className="mx-auto max-w-4xl">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Аналитика</h1>
          <button className="rounded border px-4 py-2 text-sm hover:bg-[var(--bg-hover)]" style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }} onClick={onBack}>&larr; Назад</button>
        </div>

        {/* KPI cards */}
        <div className="mb-6 grid grid-cols-4 gap-4">
          {[
            { label: 'Уроков', value: totalLessons, color: '#3b82f6' },
            { label: 'Часов', value: Math.round(totalMinutes / 60 * 10) / 10, color: '#22c55e' },
            { label: 'Формул', value: totalFormulas, color: '#8b5cf6' },
            { label: 'Штрихов', value: totalStrokes, color: '#f97316' },
          ].map(kpi => (
            <div key={kpi.label} className="rounded-lg p-4 text-center shadow-sm" style={{ backgroundColor: 'var(--bg-card)' }}>
              <div className="text-2xl font-bold" style={{ color: kpi.color }}>{kpi.value}</div>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{kpi.label}</div>
            </div>
          ))}
        </div>

        {/* Charts */}
        <div className="mb-6 grid grid-cols-2 gap-4">
          <div>
            <h3 className="mb-2 text-sm font-medium text-[color:var(--text-secondary)]">Длительность уроков</h3>
            <SVGBarChart data={durationData} width={380} height={200} />
          </div>
          <div>
            <h3 className="mb-2 text-sm font-medium text-[color:var(--text-secondary)]">Активность по урокам</h3>
            <SVGLineChart data={durationData} width={380} height={200} lineColor="#22c55e" />
          </div>
        </div>

        <div className="mb-6">
          <h3 className="mb-2 text-sm font-medium text-[color:var(--text-secondary)]">Использование инструментов</h3>
          <SVGPieChart data={toolData} width={380} height={220} />
        </div>

        {/* Recommendations */}
        <div className="rounded-lg p-6 shadow-sm" style={{ backgroundColor: 'var(--bg-card)' }}>
          <h3 className="mb-3 text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Рекомендации</h3>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            {totalFormulas > 10 ? '🎯 Активное использование формул — отличная практика!' : '💡 Используйте больше LaTeX формул для лучших конспектов.'}
          </p>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
            {totalLessons > 5 ? '🏆 Стабильные занятия — прогресс виден!' : '📚 Проводите больше уроков для точной аналитики.'}
          </p>
        </div>
      </div>
    </div>
  )
}
