import { useState, useEffect } from 'react'
import { BookOpen } from 'lucide-react'
import type { LessonManager, Lesson } from './LessonManager'
import { loadMetrics } from '../board/analytics/LessonAnalytics'
import { showToast } from '../shared/Toast'

const STATUS_LABELS: Record<string, string> = {
  draft: 'Черновик',
  active: 'В процессе',
  completed: 'Завершён',
}

export function DashboardPage({
  lessonManager,
  onOpenLesson,
  onViewConspectus,
  onReplay,
  onProfile,
}: {
  lessonManager: LessonManager
  onOpenLesson: (id: string) => void
  onViewConspectus: (id: string) => void
  onReplay?: (id: string) => void
  onProfile?: () => void
}) {
  const [, setV] = useState(0)
  const bump = () => setV(v => v + 1)

  const handleCreate = () => {
    const title = prompt('Название урока:') || ''
    if (title === '' && !confirm('Создать без названия?')) return
    const lesson = lessonManager.createLesson(title)
    lessonManager.startLesson(lesson.id)
    onOpenLesson(lesson.id)
  }

  const lessons = lessonManager.getLessons()

  const totalLessons = lessons.length
  const totalStudents = new Set(lessons.map(l => l.studentId).filter(Boolean)).size
  const totalMinutes = lessons.reduce((sum, l) => {
    const m = loadMetrics(l.id)
    return sum + (m?.duration_minutes ?? 0)
  }, 0)
  const totalFormulas = lessons.reduce((sum, l) => {
    const m = loadMetrics(l.id)
    return sum + (m?.total_formulas ?? 0)
  }, 0)

  return (
    <div className="min-h-screen p-6" style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>
      <div className="mx-auto max-w-4xl">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Rep Desk</h1>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Рабочее место репетитора</p>
          </div>
          <div className="flex gap-2">
            {onProfile && (
              <button className="rounded-lg border px-4 py-2.5 text-sm" style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }} onClick={onProfile}>
                Профиль
              </button>
            )}
            <button
              className="rounded-lg bg-blue-500 px-5 py-2.5 text-sm font-medium text-white shadow hover:bg-blue-600"
              onClick={handleCreate}
            >
              + Новый урок
            </button>
          </div>
        </div>

        <div className="mb-6 flex flex-wrap gap-2">
          {[
            { icon: '\uD83D\uDCCA', label: '\u0410\u043D\u0430\u043B\u0438\u0442\u0438\u043A\u0430', onClick: () => onProfile?.() },
            { icon: '\u2699\uFE0F', label: '\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438', onClick: () => onProfile?.() },
            { icon: '\uD83D\uDCD6', label: '\u0421\u043F\u0440\u0430\u0432\u043E\u0447\u043D\u0438\u043A', onClick: () => {} },
          ].map(a => (
            <button key={a.label} className="flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors hover:bg-[var(--bg-hover)]" style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }} onClick={a.onClick}>
              <span>{a.icon}</span>{a.label}
            </button>
          ))}
        </div>

        {lessons.length > 0 && (
          <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { icon: '📚', label: 'Уроков', value: totalLessons },
              { icon: '👥', label: 'Учеников', value: totalStudents },
              { icon: '⏱', label: 'Время', value: `${totalMinutes} мин` },
              { icon: '📐', label: 'Формул', value: totalFormulas },
            ].map(s => (
              <div key={s.label} className="rounded-xl border p-4 text-center" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}>
                <div className="text-2xl mb-1">{s.icon}</div>
                <div className="text-lg font-bold">{s.value}</div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{s.label}</div>
              </div>
            ))}
          </div>
        )}

        {lessons.length === 0 ? (
          <div className="rounded-lg p-16 text-center" style={{ backgroundColor: 'var(--bg-card)', boxShadow: 'var(--shadow)' }}>
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blue-50">
              <BookOpen size={32} className="text-blue-500" />
            </div>
            <p className="text-lg font-medium" style={{ color: 'var(--text-primary)' }}>У вас пока нет уроков</p>
            <p className="mt-2 text-sm" style={{ color: 'var(--text-muted)' }}>
              Создайте первый урок — интерактивная доска, запись, формулы и конспект в одном месте
            </p>
            <button
              className="mt-6 rounded-lg bg-blue-500 px-6 py-2.5 text-sm font-medium text-white shadow hover:bg-blue-600"
              onClick={handleCreate}
            >
              + Новый урок
            </button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {lessons.map(l => (
              <LessonCard
                key={l.id}
                lesson={l}
                studentName={lessonManager.getStudentName(l.studentId)}
                onOpen={() => onOpenLesson(l.id)}
                onConspectus={() => onViewConspectus(l.id)}
                onReplay={onReplay ? () => onReplay(l.id) : undefined}
                onDelete={() => {
                  if (confirm('Удалить урок?')) {
                    lessonManager.deleteLesson(l.id)
                    bump()
                  }
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function LessonCard({
  lesson,
  studentName,
  onOpen,
  onConspectus,
  onReplay,
  onDelete,
}: {
  lesson: Lesson
  studentName?: string
  onOpen: () => void
  onConspectus: () => void
  onReplay?: () => void
  onDelete: () => void
}) {
  const metrics = loadMetrics(lesson.id)
  const duration = metrics?.duration_minutes ?? (lesson.startedAt && lesson.endedAt ? Math.round((lesson.endedAt.getTime() - lesson.startedAt.getTime()) / 60000) : null)
  const objectCount = metrics ? (metrics.total_strokes ?? 0) + (metrics.total_texts ?? 0) + (metrics.total_formulas ?? 0) + (metrics.total_shapes ?? 0) : null
  const [showReport, setShowReport] = useState(false)

  return (
    <>
      <div className="group flex flex-col rounded-xl border p-4 transition-all hover:shadow-md" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}>
        <div className="mb-2 flex items-start justify-between">
          <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            {lesson.title || 'Без названия'}
          </h3>
          <span
            className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium"
            style={{
              backgroundColor: lesson.status === 'completed' ? 'color-mix(in srgb, #22c55e 15%, transparent)' : 'color-mix(in srgb, var(--accent) 15%, transparent)',
              color: lesson.status === 'completed' ? '#16a34a' : 'var(--accent)',
            }}
          >
            {STATUS_LABELS[lesson.status]}
          </span>
        </div>

        <div className="mb-3 space-y-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
          <div>📅 {lesson.createdAt.toLocaleDateString('ru-RU')}</div>
          {studentName && <div>👤 {studentName}</div>}
          {duration != null && <div>⏱ {duration} мин</div>}
          {objectCount != null && objectCount > 0 && <div>✏️ {objectCount} объектов</div>}
        </div>

        <div className="mt-auto flex gap-1.5 opacity-0 transition-opacity group-hover:opacity-100">
          {(lesson.status === 'draft' || lesson.status === 'active') && (
            <button
              className="flex-1 rounded-lg py-1.5 text-xs font-medium transition-colors"
              style={{ backgroundColor: 'var(--accent)', color: '#fff' }}
              onClick={onOpen}
            >
              {lesson.status === 'active' ? 'Продолжить' : 'Начать'}
            </button>
          )}
          {lesson.status === 'completed' && lesson.conspectus && (
            <button className="flex-1 rounded-lg py-1.5 text-xs font-medium transition-colors" style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }} onClick={onConspectus}>
              Конспект
            </button>
          )}
          {lesson.status === 'completed' && (
            <button className="rounded-lg px-2.5 py-1.5 text-xs transition-colors" style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }} onClick={() => setShowReport(true)} title="Отчёт родителю">
              📨
            </button>
          )}
          {lesson.status === 'completed' && onReplay && (
            <button className="rounded-lg px-2.5 py-1.5 text-xs transition-colors" style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }} onClick={onReplay} title="Воспроизвести">
              ▶
            </button>
          )}
          <button
            className="ml-auto rounded-lg px-2 py-1.5 text-xs text-red-400 transition-colors hover:bg-red-50"
            onClick={onDelete}
            title="Удалить"
          >
            🗑
          </button>
        </div>
      </div>

      {/* Parent Report Modal */}
      {showReport && (
        <ParentReportModal lesson={lesson} studentName={studentName} onClose={() => setShowReport(false)} />
      )}
    </>
  )
}

function ParentReportModal({ lesson, studentName, onClose }: { lesson: Lesson; studentName?: string; onClose: () => void }) {
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])
  const metrics = loadMetrics(lesson.id)
  const date = lesson.createdAt.toLocaleDateString('ru-RU')
  const topic = lesson.title || 'Урок'
  const duration = metrics?.duration_minutes ?? ''
  const formulaCount = metrics?.total_formulas ?? 0

  const reportText = `📚 Отчёт о занятии\n\n${studentName ? `👤 Ученик: ${studentName}\n` : ''}📅 Дата: ${date}\n📝 Тема: ${topic}\n⏱ Длительность: ${duration} мин\n📐 Формул изучено: ${formulaCount}\n\nС уважением, преподаватель`

  const handleCopy = () => {
    navigator.clipboard.writeText(reportText)
    setCopied(true)
    showToast('Отчёт скопирован', 'success')
    setTimeout(() => setCopied(false), 2000)
  }

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(reportText)}`
  const telegramUrl = `https://t.me/share/url?text=${encodeURIComponent(reportText)}`

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div className="w-96 rounded-xl p-5 shadow-2xl" style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }} onClick={e => e.stopPropagation()}>
        <h2 className="mb-4 text-base font-semibold">Отчёт для родителя</h2>
        <pre className="mb-4 whitespace-pre-wrap rounded-lg p-3 text-xs leading-relaxed" style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}>
          {reportText}
        </pre>
        <div className="grid grid-cols-3 gap-2 mb-3">
          <button className="rounded-lg py-2 text-xs font-medium text-white transition-colors" style={{ backgroundColor: 'var(--accent)' }} onClick={handleCopy}>
            {copied ? '✓ Скопировано' : '📋 Копировать'}
          </button>
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center rounded-lg bg-green-500 py-2 text-xs font-medium text-white transition-colors hover:bg-green-600">
            📱 WhatsApp
          </a>
          <a href={telegramUrl} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center rounded-lg py-2 text-xs font-medium text-white transition-colors" style={{ backgroundColor: '#0088cc' }}>
            📱 Telegram
          </a>
        </div>
        <button className="w-full rounded-lg py-2 text-xs transition-colors" style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }} onClick={onClose}>
          Закрыть
        </button>
      </div>
    </div>
  )
}
