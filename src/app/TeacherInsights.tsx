import { useMemo } from 'react'
import type { LessonManager } from './LessonManager'
import { loadMetrics } from '../board/analytics/LessonAnalytics'
import { SVGBarChart } from '../shared/charts/SVGBarChart'

export function TeacherInsights({ lessonManager, onBack }: {
  lessonManager: LessonManager; onBack: () => void
}) {
  const lessons = useMemo(() => lessonManager.getLessons().filter(l => l.status === 'completed'), [lessonManager])
  const metrics = useMemo(() => lessons.map(l => loadMetrics(l.id)).filter(Boolean), [lessons])

  const avgDuration = metrics.length > 0 ? Math.round(metrics.reduce((s, m) => s + (m?.duration_minutes ?? 0), 0) / metrics.length) : 0
  const avgStrokes = metrics.length > 0 ? Math.round(metrics.reduce((s, m) => s + (m?.total_strokes ?? 0), 0) / metrics.length) : 0
  const avgFormulas = metrics.length > 0 ? Math.round(metrics.reduce((s, m) => s + (m?.total_formulas ?? 0), 0) / metrics.length * 10) / 10 : 0

  const durationData = metrics.slice(-10).map((m, i) => ({ label: `#${i+1}`, value: m?.duration_minutes ?? 0 }))

  return (
    <div className="min-h-screen p-6" style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>
      <div className="mx-auto max-w-3xl">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Инсайты преподавателя</h1>
          <button className="rounded border px-4 py-2 text-sm hover:bg-[var(--bg-hover)]" style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }} onClick={onBack}>&larr;</button>
        </div>

        <div className="mb-6 grid grid-cols-3 gap-4">
          <div className="rounded-lg p-4 text-center shadow-sm" style={{ backgroundColor: 'var(--bg-card)' }}>
            <div className="text-2xl font-bold text-blue-600">{avgDuration} мин</div>
            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Ср. длительность</div>
          </div>
          <div className="rounded-lg p-4 text-center shadow-sm" style={{ backgroundColor: 'var(--bg-card)' }}>
            <div className="text-2xl font-bold text-green-600">{avgStrokes}</div>
            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Ср. штрихов/урок</div>
          </div>
          <div className="rounded-lg p-4 text-center shadow-sm" style={{ backgroundColor: 'var(--bg-card)' }}>
            <div className="text-2xl font-bold text-purple-600">{avgFormulas}</div>
            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Ср. формул/урок</div>
          </div>
        </div>

        <div className="mb-6">
          <h3 className="mb-2 text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Длительность уроков</h3>
          <SVGBarChart data={durationData} width={700} height={220} barColor="#3b82f6" />
        </div>

        <div className="rounded-lg p-6 shadow-sm" style={{ backgroundColor: 'var(--bg-card)' }}>
          <h3 className="mb-2 text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Рекомендации</h3>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            {avgFormulas < 3 ? '💡 Используйте больше LaTeX формул — это улучшит автоматические конспекты.' : '✅ Хороший баланс формул.'}
          </p>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
            {avgDuration > 50 ? '⚠️ Уроки длинные — рассмотрите перерывы каждые 30 мин.' : '✅ Оптимальная длительность уроков.'}
          </p>
        </div>
      </div>
    </div>
  )
}
