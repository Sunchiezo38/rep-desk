import { useState } from 'react'
import type { LessonManager, Lesson } from './LessonManager'

const STATUS_STYLES: Record<string, string> = {
  draft: 'bg-gray-100 text-gray-600',
  active: 'bg-green-100 text-green-700',
  completed: 'bg-blue-100 text-blue-700',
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
}: {
  lessonManager: LessonManager
  onOpenLesson: (id: string) => void
  onViewConspectus: (id: string) => void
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
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Rep Desk</h1>
            <p className="text-sm text-gray-400">Рабочее место репетитора</p>
          </div>
          <button
            className="rounded-lg bg-blue-500 px-5 py-2.5 text-sm font-medium text-white shadow hover:bg-blue-600"
            onClick={handleCreate}
          >
            + Новый урок
          </button>
        </div>

        {lessons.length === 0 ? (
          <div className="rounded-lg bg-white p-12 text-center shadow-sm">
            <p className="text-lg text-gray-400">Нет уроков</p>
            <p className="mt-1 text-sm text-gray-300">
              Нажмите &ldquo;Новый урок&rdquo; чтобы начать
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {lessons.map(l => (
              <LessonCard
                key={l.id}
                lesson={l}
                onOpen={() => onOpenLesson(l.id)}
                onConspectus={() => onViewConspectus(l.id)}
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
  onOpen,
  onConspectus,
  onDelete,
}: {
  lesson: Lesson
  onOpen: () => void
  onConspectus: () => void
  onDelete: () => void
}) {
  return (
    <div className="flex items-center gap-3 rounded-lg bg-white p-4 shadow-sm">
      <div className="flex-1">
        <p className="font-medium text-gray-800">
          {lesson.title || 'Без названия'}
        </p>
        <p className="text-xs text-gray-400">
          {lesson.createdAt.toLocaleDateString('ru-RU')}{' '}
          {lesson.startedAt && `· ${Math.round((((lesson.endedAt ?? new Date()).getTime()) - lesson.startedAt.getTime()) / 60000)} мин`}
        </p>
      </div>
      <span
        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES[lesson.status]}`}
      >
        {STATUS_LABELS[lesson.status]}
      </span>
      <div className="flex gap-1">
        {lesson.status === 'completed' && lesson.conspectus && (
          <button
            className="rounded px-3 py-1.5 text-xs text-blue-600 hover:bg-blue-50"
            onClick={onConspectus}
          >
            Конспект
          </button>
        )}
        {(lesson.status === 'draft' || lesson.status === 'active') && (
          <button
            className="rounded px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-100"
            onClick={onOpen}
          >
            {lesson.status === 'active' ? 'Продолжить' : 'Начать'}
          </button>
        )}
        {lesson.status === 'draft' && (
          <button
            className="rounded px-3 py-1.5 text-xs text-red-500 hover:bg-red-50"
            onClick={onDelete}
          >
            Удалить
          </button>
        )}
      </div>
    </div>
  )
}
