import { useState, useMemo } from 'react'
import type { LessonManager } from './LessonManager'
import { loadMetrics, type LessonMetrics } from '../board/analytics/LessonAnalytics'

export function ProgressPage({
  lessonManager,
  onBack,
}: {
  lessonManager: LessonManager
  onBack: () => void
}) {
  const lessons = useMemo(
    () => lessonManager.getLessons().filter(l => l.status === 'completed'),
    [lessonManager],
  )

  const [selectedIds, setSelectedIds] = useState<[string, string] | null>(null)

  const toggle = (id: string) => {
    setSelectedIds(prev => {
      if (!prev) return [id, '']
      if (prev[0] === id) return null
      if (prev[1] === id) return [prev[0], '']
      if (!prev[1]) return [prev[0], id]
      return [id, '']
    })
  }

  const metrics: [LessonMetrics | null, LessonMetrics | null] = [
    selectedIds?.[0] ? loadMetrics(selectedIds[0]) : null,
    selectedIds?.[1] ? loadMetrics(selectedIds[1]) : null,
  ]

  return (
    <div className="min-h-screen p-6" style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>
      <div className="mx-auto max-w-3xl">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Прогресс</h1>
          <button className="rounded border px-4 py-2 text-sm hover:bg-[var(--bg-hover)]" style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }} onClick={onBack}>
            &larr; Назад
          </button>
        </div>

        {lessons.length < 2 ? (
          <div className="rounded-lg p-12 text-center shadow-sm" style={{ backgroundColor: 'var(--bg-card)' }}>
            <p style={{ color: 'var(--text-muted)' }}>Нужно минимум 2 завершённых урока для сравнения</p>
          </div>
        ) : (
          <>
            <p className="mb-3 text-sm" style={{ color: 'var(--text-muted)' }}>Выберите 2 урока для сравнения:</p>
            <div className="mb-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {lessons.map(l => (
                <button
                  key={l.id}
                  className={`rounded-lg border p-3 text-left text-sm transition-shadow ${
                    selectedIds?.includes(l.id) ? 'border-blue-400 bg-blue-50' : 'hover:shadow'
                  }`}
                  style={!selectedIds?.includes(l.id) ? { borderColor: 'var(--border)', backgroundColor: 'var(--bg-card)' } : undefined}
                  onClick={() => toggle(l.id)}
                >
                  <div className="font-medium" style={{ color: 'var(--text-secondary)' }}>{l.title || 'Без темы'}</div>
                  <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{l.createdAt.toLocaleDateString('ru-RU')}</div>
                </button>
              ))}
            </div>

            {selectedIds?.[0] && selectedIds?.[1] && metrics[0] && metrics[1] && (
              <div className="rounded-lg p-6 shadow-sm" style={{ backgroundColor: 'var(--bg-card)' }}>
                <h2 className="mb-4 text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>Сравнение</h2>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left text-xs" style={{ color: 'var(--text-muted)' }}>
                      <th className="pb-2">Метрика</th>
                      <th className="pb-2">Урок 1</th>
                      <th className="pb-2">Урок 2</th>
                      <th className="pb-2">Изменение</th>
                    </tr>
                  </thead>
                  <tbody style={{ color: 'var(--text-secondary)' }}>
                    <CompRow label="Длительность" v1={`${metrics[0].duration_minutes} мин`} v2={`${metrics[1].duration_minutes} мин`} diff={metrics[1].duration_minutes - metrics[0].duration_minutes} unit=" мин" />
                    <CompRow label="Штрихов" v1={String(metrics[0].total_strokes)} v2={String(metrics[1].total_strokes)} diff={metrics[1].total_strokes - metrics[0].total_strokes} />
                    <CompRow label="Текстов" v1={String(metrics[0].total_texts)} v2={String(metrics[1].total_texts)} diff={metrics[1].total_texts - metrics[0].total_texts} />
                    <CompRow label="Формул" v1={String(metrics[0].total_formulas)} v2={String(metrics[1].total_formulas)} diff={metrics[1].total_formulas - metrics[0].total_formulas} />
                    <CompRow label="Страниц" v1={String(metrics[0].pages_used)} v2={String(metrics[1].pages_used)} diff={metrics[1].pages_used - metrics[0].pages_used} />
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

function CompRow({ label, v1, v2, diff, unit = '' }: { label: string; v1: string; v2: string; diff: number; unit?: string }) {
  return (
    <tr className="border-b last:border-0">
      <td className="py-2" style={{ color: 'var(--text-muted)' }}>{label}</td>
      <td className="py-2">{v1}</td>
      <td className="py-2">{v2}</td>
      <td className={`py-2 font-medium ${diff > 0 ? 'text-green-600' : diff < 0 ? 'text-red-500' : ''}`} style={diff === 0 ? { color: 'var(--text-muted)' } : undefined}>
        {diff > 0 ? '+' : ''}{diff}{unit}
      </td>
    </tr>
  )
}
