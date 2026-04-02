import { useState } from 'react'
import { BookOpen } from 'lucide-react'
import type { LessonManager, Lesson } from './LessonManager'
import { loadMetrics } from '../board/analytics/LessonAnalytics'

const STATUS_STYLES: Record<string, string> = {
  draft: 'bg-gray-100 text-gray-600',
  active: 'bg-green-100 text-green-700 animate-pulse',
  completed: 'bg-emerald-100 text-emerald-700',
}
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
  return (
    <div className="flex flex-col rounded-lg p-5 transition-shadow hover:shadow-md" style={{ backgroundColor: 'var(--bg-card)', boxShadow: 'var(--shadow)' }}>
      <div className="mb-3 flex items-start justify-between">
        <h3 className="font-medium">
          {lesson.title || 'Без темы'}
        </h3>
        <span
          className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES[lesson.status]}`}
        >
          {STATUS_LABELS[lesson.status]}
        </span>
      </div>

      <div className="mb-4 space-y-1 text-xs" style={{ color: 'var(--text-muted)' }}>
        <p>{lesson.createdAt.toLocaleDateString('ru-RU')}</p>
        {studentName && <p>Ученик: {studentName}</p>}
        {lesson.status === 'completed' && (() => {
          const m = loadMetrics(lesson.id)
          return m ? <p>{m.duration_minutes} мин, {m.pages_used} стр.</p> : null
        })()}
        {lesson.startedAt && lesson.endedAt && (
          <p>
            {Math.round(
              (lesson.endedAt.getTime() - lesson.startedAt.getTime()) / 60000,
            )}{' '}
            мин
          </p>
        )}
      </div>

      <div className="mt-auto flex gap-2">
        {lesson.status === 'completed' && lesson.conspectus && (
          <button
            className="flex-1 rounded bg-blue-50 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-100"
            onClick={onConspectus}
          >
            Конспект
          </button>
        )}
        {lesson.status === 'completed' && (
          <button
            className="rounded bg-green-50 px-3 py-1.5 text-xs font-medium text-green-600 hover:bg-green-100"
            onClick={() => {
              const text = `📚 Отчёт об уроке\n\n📅 ${lesson.createdAt.toLocaleDateString('ru-RU')}\n📝 Тема: ${lesson.title || 'Урок'}\n\n✏️ Конспект прилагается.\n\nС уважением, преподаватель`
              navigator.clipboard.writeText(text)
              alert('Текст для WhatsApp скопирован!')
            }}
            title="Скопировать отчёт для WhatsApp"
          >
            📨
          </button>
        )}
        {lesson.status === 'completed' && onReplay && (
          <button
            className="rounded bg-purple-50 px-3 py-1.5 text-xs font-medium text-purple-600 hover:bg-purple-100"
            onClick={onReplay}
          >
            Replay
          </button>
        )}
        {(lesson.status === 'draft' || lesson.status === 'active') && (
          <button
            className="flex-1 rounded py-1.5 text-xs font-medium hover:bg-[var(--bg-hover)]"
            style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}
            onClick={onOpen}
          >
            {lesson.status === 'active' ? 'Продолжить' : 'Начать'}
          </button>
        )}
        <button
          className="rounded px-3 py-1.5 text-xs text-red-500 hover:bg-red-50"
          onClick={onDelete}
          title="Удалить урок"
        >
          &times;
        </button>
      </div>
    </div>
  )
}
