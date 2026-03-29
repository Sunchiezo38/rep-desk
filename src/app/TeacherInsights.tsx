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
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-800">Инсайты преподавателя</h1>
          <button className="rounded border px-4 py-2 text-sm text-gray-600 hover:bg-gray-50" onClick={onBack}>&larr;</button>
        </div>

        <div className="mb-6 grid grid-cols-3 gap-4">
          <div className="rounded-lg bg-white p-4 text-center shadow-sm">
            <div className="text-2xl font-bold text-blue-600">{avgDuration} мин</div>
            <div className="text-xs text-gray-500">Ср. длительность</div>
          </div>
          <div className="rounded-lg bg-white p-4 text-center shadow-sm">
            <div className="text-2xl font-bold text-green-600">{avgStrokes}</div>
            <div className="text-xs text-gray-500">Ср. штрихов/урок</div>
          </div>
          <div className="rounded-lg bg-white p-4 text-center shadow-sm">
            <div className="text-2xl font-bold text-purple-600">{avgFormulas}</div>
            <div className="text-xs text-gray-500">Ср. формул/урок</div>
          </div>
        </div>

        <div className="mb-6">
          <h3 className="mb-2 text-sm font-medium text-gray-700">Длительность уроков</h3>
          <SVGBarChart data={durationData} width={700} height={220} barColor="#3b82f6" />
        </div>

        <div className="rounded-lg bg-white p-6 shadow-sm">
          <h3 className="mb-2 text-sm font-semibold text-gray-800">Рекомендации</h3>
          <p className="text-sm text-gray-600">
            {avgFormulas < 3 ? '💡 Используйте больше LaTeX формул — это улучшит автоматические конспекты.' : '✅ Хороший баланс формул.'}
          </p>
          <p className="mt-1 text-sm text-gray-600">
            {avgDuration > 50 ? '⚠️ Уроки длинные — рассмотрите перерывы каждые 30 мин.' : '✅ Оптимальная длительность уроков.'}
          </p>
        </div>
      </div>
    </div>
  )
}
